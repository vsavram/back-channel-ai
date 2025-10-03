import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { receiverId, message } = await request.json();

    if (!receiverId || !message) {
      return NextResponse.json({ error: "Receiver ID and message are required" }, { status: 400 });
    }

    // Check if receiver exists
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId }
    });

    if (!receiver) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if request already exists
    const existingRequest = await prisma.chatRequest.findUnique({
      where: {
        senderId_receiverId: {
          senderId: session.user.id,
          receiverId: receiverId
        }
      }
    });

    if (existingRequest) {
      return NextResponse.json({ error: "Chat request already sent" }, { status: 400 });
    }

    // Create chat request
    const chatRequest = await prisma.chatRequest.create({
      data: {
        senderId: session.user.id,
        receiverId: receiverId,
        message: message,
        status: 'PENDING'
      },
      include: {
        sender: {
          include: {
            profile: true
          }
        }
      }
    });

    // TODO: Send notification email/push notification to receiver

    return NextResponse.json(chatRequest);
  } catch (error) {
    console.error("Create chat request error:", error);
    return NextResponse.json(
      { error: "Failed to send chat request" },
      { status: 500 }
    );
  }
}

// Get pending chat requests (for current user)
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const pendingRequests = await prisma.chatRequest.findMany({
      where: {
        receiverId: session.user.id,
        status: 'PENDING'
      },
      include: {
        sender: {
          include: {
            profile: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(pendingRequests);
  } catch (error) {
    console.error("Get chat requests error:", error);
    return NextResponse.json(
      { error: "Failed to fetch chat requests" },
      { status: 500 }
    );
  }
}