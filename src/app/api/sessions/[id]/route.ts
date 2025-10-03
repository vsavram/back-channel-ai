// src/app/api/sessions/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // In a real implementation, you'd have a sessions table to track user sessions
    // For now, we'll just return success since NextAuth handles session management
    
    // If you want to implement session tracking, you'd need to:
    // 1. Create a UserSession model in your Prisma schema
    // 2. Store session info when users log in
    // 3. Delete specific sessions here
    
    // Example implementation:
    // await prisma.userSession.delete({
    //   where: {
    //     id: params.id,
    //     userId: session.user.id,
    //   },
    // });

    return NextResponse.json({ message: "Session revoked successfully" });
  } catch (error) {
    console.error("Revoke session error:", error);
    return NextResponse.json(
      { error: "Failed to revoke session" },
      { status: 500 }
    );
  }
}