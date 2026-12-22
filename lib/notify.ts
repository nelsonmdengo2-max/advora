import { NotificationType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface NotifyInput {
  workspaceId?: string | null;
  userId?: string | null;
  type?: NotificationType;
  title: string;
  body?: string | null;
  link?: string | null;
}

/** Create an in-app notification. Never throws. */
export async function notify(input: NotifyInput) {
  try {
    await prisma.notification.create({
      data: {
        workspaceId: input.workspaceId ?? undefined,
        userId: input.userId ?? undefined,
        type: input.type ?? "SYSTEM",
        title: input.title,
        body: input.body ?? undefined,
        link: input.link ?? undefined,
      },
    });
  } catch (error) {
    console.error("ADVORA notification write failed", error instanceof Error ? error.message : error);
  }
}
