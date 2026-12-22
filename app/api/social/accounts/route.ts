import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, requireMembership, toErrorResponse, ApiError } from "@/lib/session";
import { planOf } from "@/lib/plans";
import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { SocialPlatform } from "@prisma/client";

const createSchema = z.object({
  workspaceId: z.string().min(1).max(128),
  platform: z.enum(["FACEBOOK", "INSTAGRAM", "TIKTOK", "YOUTUBE", "LINKEDIN", "X", "WHATSAPP"]),
  displayName: z.string().trim().min(1).max(80),
  handle: z.string().trim().min(1).max(80),
  platformAccountId: z.string().trim().min(1).max(120),
});

/**
 * OAuth connect flow lands here once platform apps are approved. In the
 * sandbox there are no real OAuth credentials yet, so connections register
 * with status CONNECTED but no tokens — the publishing engine detects that
 * and refuses to pretend a live post happened.
 */
export async function GET(req: Request) {
  try {
    const user = await requireApiUser();
    const workspaceId = new URL(req.url).searchParams.get("workspaceId");
    if (!workspaceId) throw new ApiError(400, "Workspace inahitajika.");
    await requireMembership(workspaceId, user.id);
    const accounts = await prisma.socialAccount.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true, platform: true, displayName: true, handle: true, status: true,
        platformAccountId: true, scopes: true, tokenExpiresAt: true, createdAt: true,
      },
    });
    return NextResponse.json({ accounts });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`social-connect:${clientIp(req)}`, 20, 60_000).ok) {
      throw new ApiError(429, "Ombi nyingi. Subiri kidogo.");
    }
    const user = await requireApiUser();
    const parsed = createSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Jaza taarifa sahihi za akaunti.");

    const { workspaceId, platform, displayName, handle, platformAccountId } = parsed.data;
    await requireMembership(workspaceId, user.id);

    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId }, select: { plan: true } });
    const limit = planOf(workspace?.plan).limits.socialAccounts;
    if (limit !== -1) {
      const count = await prisma.socialAccount.count({ where: { workspaceId } });
      if (count >= limit) {
        throw new ApiError(402, `Ukomo wa akaunti (${limit}) umefika kwenye mpango wako. Boresha mpango ili kuongeza zaidi.`);
      }
    }

    const existing = await prisma.socialAccount.findUnique({
      where: { platform_platformAccountId: { platform: platform as SocialPlatform, platformAccountId } },
    });
    if (existing && existing.workspaceId !== workspaceId) {
      throw new ApiError(409, "Akaunti hii imefungwa kwenye workspace nyingine.");
    }

    const account = existing
      ? await prisma.socialAccount.update({
          where: { id: existing.id },
          data: { displayName, handle, status: "CONNECTED" },
        })
      : await prisma.socialAccount.create({
          data: {
            workspaceId,
            platform: platform as SocialPlatform,
            displayName,
            handle,
            platformAccountId,
            status: "CONNECTED",
          },
        });

    await notify({
      workspaceId,
      userId: user.id,
      type: "TEAM",
      title: "Akaunti imeunganishwa",
      body: `${displayName} (${platform}) sasa ipo kwenye workspace yako.`,
      link: "/dashboard/social",
    });
    await audit({
      workspaceId,
      actorId: user.id,
      actorEmail: user.email,
      action: "social.account.connect",
      entity: "SocialAccount",
      entityId: account.id,
      ip: clientIp(req),
    });

    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
