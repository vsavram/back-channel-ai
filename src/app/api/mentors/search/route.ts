import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  
  const query = searchParams.get("query") || "";
  const industry = searchParams.get("industry") || "";
  const location = searchParams.get("location") || "";
  const company = searchParams.get("company") || "";
  const minRate = parseInt(searchParams.get("minRate") || "0");
  const maxRate = parseInt(searchParams.get("maxRate") || "500");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = 12;
  const skip = (page - 1) * limit;

  try {
    const where = {
      role: "MENTOR" as const,
      mentorProfile: {
        acceptingBookings: true,
        hourlyRate: {
          gte: minRate,
          lte: maxRate
        },
        ...(industry && { industry }),
        ...(company && { 
          company: { 
            contains: company, 
            mode: "insensitive" as const 
          } 
        })
      },
      profile: {
        ...(location && { 
          location: { 
            contains: location, 
            mode: "insensitive" as const 
          } 
        }),
        ...(query && {
          OR: [
            { firstName: { contains: query, mode: "insensitive" as const } },
            { lastName: { contains: query, mode: "insensitive" as const } },
            { bio: { contains: query, mode: "insensitive" as const } }
          ]
        })
      }
    };

    const [mentors, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: {
          profile: {
            include: {
              socialLinks: true
            }
          },
          mentorProfile: {
            include: {
              specialties: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      prisma.user.count({ where })
    ]);

    return NextResponse.json({
      mentors,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error("Search mentors error:", error);
    return NextResponse.json(
      { error: "Failed to search mentors" },
      { status: 500 }
    );
  }
}