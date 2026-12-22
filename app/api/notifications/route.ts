import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiUser, toErrorResponse, ApiError } from "@/lib/session";

export async function GET() {
  try {
    const user = await requireApiUser();
    const notifications = await prisma.notification.findMany({
      where: { OR: [{ userId: user.id }, { workspaceId: { not: null }, user: null }] },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    // Workspace notifications: include those of the user's workspaces.
    const memberships = await prisma.workspaceMember.findMany({ where: { userId: user.id }, select: { workspaceId: true } });
    const workspaceIds = memberships.map((m) => m.workspaceId);
    const workspaceNotifications = await prisma.notification.findMany({
      where: { workspaceId: { in: workspaceIds } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const merged = [...notifications, ...workspaceNotifications]
      .filter((item, index, list) => list.findIndex((candidate) => candidate.id === item.id) === index)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 60);

    return NextResponse.json({
      notifications: merged.map((item) => ({
        id: item.id,
        type: item.type,
        title: item.title,
        body: item.body,
        link: item.link,
        readAt: item.readAt ? item.readAt.toISOString() : null,
        createdAt: item.createdAt.toISOString(),
      })),
      unread: merged.filter((item) => !item.readAt).length,
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}

const actionSchema = z.object({
  action: z.enum(["read", "read_all"]),
  id: z.string().max(128).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireApiUser();
    const parsed = actionSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Kitendo si sahihi.");

    const memberships = await prisma.workspaceMember.findMany({ where: { userId: user.id }, select: { workspaceId: true } });
    const workspaceIds = memberships.map((m) => m.workspaceId);

    if (parsed.data.action === "read_all") {
      await prisma.notification.updateMany({
        where: { readAt: null, OR: [{ userId: user.id }, { workspaceId: { in: workspaceIds } }] },
        data: { readAt: new Date() },
      });
      return NextResponse.json({ success: true });
    }

    if (!parsed.data.id) throw new ApiError(400, "ID inahitajika.");
    const notification = await prisma.notification.findUnique({ where: { id: parsed.data.id } });
    if (!notification || (notification.userId !== user.id && (!notification.workspaceId || !workspaceIds.includes(notification.workspaceId)))) {
      throw new ApiError(404, "Taarifa haipo.");
    }
    await prisma.notification.update({ where: { id: parsed.data.id }, data: { readAt: new Date() } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
