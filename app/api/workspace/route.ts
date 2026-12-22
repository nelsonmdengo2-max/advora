import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, toErrorResponse, ApiError } from "@/lib/session";
import { planOf } from "@/lib/plans";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { rateLimit, clientIp } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
});

export async function POST(req: Request) {
  try {
    const limit = rateLimit(`workspace-create:${clientIp(req)}`, 10, 60_000);
    if (!limit.ok) throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");

    const user = await requireApiUser();
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Jina si sahihi. Weka herufi 2 hadi 80.");

    // Enforce the plan's workspace limit.
    const memberships = await prisma.workspaceMember.findMany({
      where: { userId: user.id },
      select: { workspace: { select: { plan: true } } },
    });
    const highestLimit = memberships.reduce((max, membership) => Math.max(max, planOf(membership.workspace.plan).limits.workspaces), 0);
    if (memberships.length >= Math.max(1, highestLimit)) {
      throw new ApiError(402, "Ukomo wa workspaces umefikiwa kwenye mpango wako. Boresha mpango ili kuunda zaidi.");
    }

    const name = parsed.data.name;
    const base =
      name
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 40) || "workspace";
    const slug = `${base}-${crypto.randomUUID().slice(0, 8)}`;

    const workspace = await prisma.$transaction(async (tx) => {
      const created = await tx.workspace.create({ data: { name, slug } });
      await tx.workspaceMember.create({ data: { workspaceId: created.id, userId: user.id, role: "OWNER" } });
      return created;
    });

    await notify({
      workspaceId: workspace.id,
      userId: user.id,
      type: "SYSTEM",
      title: "Workspace yako imeundwa",
      body: `Karibu ${name}! Anza kwa kuongeza bidhaa zako kwenye maktaba.`,
      link: "/dashboard/products",
    });
    await audit({
      workspaceId: workspace.id,
      actorId: user.id,
      actorEmail: user.email,
      action: "workspace.create",
      entity: "Workspace",
      entityId: workspace.id,
      ip: clientIp(req),
    });

    return NextResponse.json({ id: workspace.id, name: workspace.name, slug: workspace.slug }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function GET() {
  try {
    const user = await requireApiUser();
    const memberships = await prisma.workspaceMember.findMany({
      where: { userId: user.id },
      include: { workspace: { select: { id: true, name: true, slug: true, plan: true } } },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({
      workspaces: memberships.map((membership) => membership.workspace),
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export const dynamic = "force-dynamic";
