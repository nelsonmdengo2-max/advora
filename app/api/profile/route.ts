import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { requireApiUser, toErrorResponse, ApiError } from "@/lib/session";
import { headers } from "next/headers";

const schema = z.object({ name: z.string().trim().min(2).max(100) });

export async function PATCH(req: Request) {
  try {
    const user = await requireApiUser();
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new ApiError(400, "Jina si sahihi.");

    // Update through Better Auth so the session cookie cache stays consistent.
    await auth.api.updateUser({
      headers: await headers(),
      body: { name: parsed.data.name },
    });
    const fresh = await prisma.user.findUnique({ where: { id: user.id }, select: { id: true, name: true, email: true } });
    return NextResponse.json({ user: fresh });
  } catch (error) {
    return toErrorResponse(error);
  }
}
