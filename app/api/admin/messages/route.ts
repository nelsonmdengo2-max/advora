import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin, toErrorResponse, ApiError } from "@/lib/session";

export async function GET() {
  try {
    await requireApiAdmin();
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ messages });
  } catch (error) {
    return toErrorResponse(error);
  }
}

const schema = z.object({ id: z.string().min(1).max(128), handled: z.boolean() });

export async function PATCH(req: Request) {
  try {
    await requireApiAdmin();
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Taarifa si sahihi.");
    const message = await prisma.contactMessage.update({
      where: { id: parsed.data.id },
      data: { handled: parsed.data.handled },
    });
    return NextResponse.json({ message });
  } catch (error) {
    return toErrorResponse(error);
  }
}
