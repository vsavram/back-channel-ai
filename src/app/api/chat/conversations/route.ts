import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const conversations = await prisma.conversation.findMany({
      where: {
        participants: {
          some: {
            userId: session.user.id
          }
        },
        isActive: true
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
        },
        messages: {
          orderBy: {
            createdAt: 'desc'
          },
          take: 1,
          include: {
            sender: {
              include: {
                profile: true
              }
            }
          }
        },
        _count: {
          select: {
            messages: {
              where: {
                readBy: {
                  none: {
                    userId: session.user.id
                  }
                },
                senderId: {
                  not: session.user.id
                }
              }
            }
          }
        }
      },
      orderBy: {
        lastMessageAt: 'desc'
      }
    });

    // Format conversations for frontend
    const formattedConversations = conversations.map(conv => {
      const otherParticipant = conv.participants.find(p => p.userId !== session.user.id);
      const lastMessage = conv.messages[0];
      
      return {
        id: conv.id,
        otherUser: otherParticipant?.user,
        lastMessage: lastMessage,
        unreadCount: conv._count.messages,
        lastMessageAt: conv.lastMessageAt || conv.createdAt,
        createdAt: conv.createdAt
      };
    });

    return NextResponse.json(formattedConversations);
  } catch (error) {
    console.error("Get conversations error:", error);
    return NextResponse.json(
      { error: "Failed to fetch conversations" },
      { status: 500 }
    );
  }
}