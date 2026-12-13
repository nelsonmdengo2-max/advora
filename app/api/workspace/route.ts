import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const workspaceSchema = z.object({ name: z.string().trim().min(2).max(80) });

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Tafadhali ingia kwanza." }, { status: 401 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Taarifa za workspace si sahihi." }, { status: 400 });
  }

  const parsed = workspaceSchema.safeParse({ name: form.get("name") });
  if (!parsed.success) return NextResponse.json({ error: "Jina la biashara liwe na herufi 2 hadi 80." }, { status: 400 });

  const existing = await prisma.workspaceMember.findFirst({ where: { userId: session.user.id }, select: { id: true } });
  if (existing) return NextResponse.redirect(new URL("/dashboard", req.url), 303);

  const name = parsed.data.name;
  const base = name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "workspace";
  const slug = base + "-" + crypto.randomUUID().slice(0, 8);

  await prisma.$transaction(async (tx) => {
    const workspace = await tx.workspace.create({ data: { name, slug } });
    await tx.workspaceMember.create({ data: { workspaceId: workspace.id, userId: session.user.id, role: "OWNER" } });
  });

  return NextResponse.redirect(new URL("/dashboard", req.url), 303);
}
