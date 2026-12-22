import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin, toErrorResponse } from "@/lib/session";

export async function GET(req: Request) {
  try {
    await requireApiAdmin();
    const query = (new URL(req.url).searchParams.get("q") || "").trim();
    const users = await prisma.user.findMany({
      where: query
        ? { OR: [{ name: { contains: query, mode: "insensitive" } }, { email: { contains: query, mode: "insensitive" } }] }
        : undefined,
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        _count: { select: { memberships: true, sessions: true } },
      },
    });
    return NextResponse.json({
      users: users.map(({ _count, ...user }) => ({ ...user, workspaces: _count.memberships, sessions: _count.sessions })),
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
