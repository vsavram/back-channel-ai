import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { action } = await request.json(); // 'accept' or 'reject'
    const requestId = params.id;

    if (!action || !['accept', 'reject'].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    // Find the chat request
    const chatRequest = await prisma.chatRequest.findUnique({
      where: { id: requestId },
      include: {
        sender: {
          include: {
            profile: true
          }
        },
        receiver: {
          include: {
            profile: true
          }
        }
      }
    });

    if (!chatRequest) {
      return NextResponse.json({ error: "Chat request not found" }, { status: 404 });
    }

    // Check if current user is the receiver
    if (chatRequest.receiverId !== session.user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // Check if request is still pending
    if (chatRequest.status !== 'PENDING') {
      return NextResponse.json({ error: "Request already processed" }, { status: 400 });
    }

    if (action === 'reject') {
      // Simply update status to rejected
      const updatedRequest = await prisma.chatRequest.update({
        where: { id: requestId },
        data: { status: 'REJECTED' }
      });

      return NextResponse.json({ message: "Chat request rejected", request: updatedRequest });
    }

    // Accept the request - create conversation
    const result = await prisma.$transaction(async (tx) => {
      // Create conversation
      const conversation = await tx.conversation.create({
        data: {
          participants: {
            create: [
              { userId: chatRequest.senderId },
              { userId: chatRequest.receiverId }
            ]
          }
        },
        include: {
          participants: {
            include: {
              user: {
                include: {
                  profile: true
                }
              }
            }
          }
        }
      });

      // Update chat request status and link to conversation
      const updatedRequest = await tx.chatRequest.update({
        where: { id: requestId },
        data: {
          status: 'ACCEPTED',
          conversationId: conversation.id
        }
      });

      // Create initial system message
      await tx.message.create({
        data: {
          conversationId: conversation.id,
          senderId: chatRequest.senderId,
          content: chatRequest.message,
          messageType: 'TEXT'
        }
      });

      return { conversation, request: updatedRequest };
    });

    return NextResponse.json({
      message: "Chat request accepted",
      conversation: result.conversation,
      request: result.request
    });

  } catch (error) {
    console.error("Process chat request error:", error);
    return NextResponse.json(
      { error: "Failed to process chat request" },
      { status: 500 }
    );
  }
}