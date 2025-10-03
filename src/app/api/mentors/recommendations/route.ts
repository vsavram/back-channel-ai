// src/app/api/mentors/recommendations/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MENTEE") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get mentee's profile and interests
    const mentee = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        profile: {
          include: {
            interests: true
          }
        }
      }
    });

    if (!mentee?.profile) {
      // If no profile, return popular mentors
      return getPopularMentors();
    }

    const menteeInterests = mentee.profile.interests.map(i => i.name.toLowerCase());
    const menteeLocation = mentee.profile.location?.toLowerCase();

    // Build recommendation scoring query
    const mentors = await prisma.user.findMany({
      where: {
        role: "MENTOR",
        mentorProfile: {
          acceptingBookings: true
        }
      },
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
      }
    });

    // Score mentors based on relevance
    const scoredMentors = mentors.map(mentor => {
      let score = 0;
      
      // Interest/specialty matching (highest weight)
      const mentorSpecialties = mentor.mentorProfile?.specialties.map(s => s.name.toLowerCase()) || [];
      const interestMatches = menteeInterests.filter(interest => 
        mentorSpecialties.some(specialty => 
          specialty.includes(interest) || interest.includes(specialty)
        )
      ).length;
      score += interestMatches * 10;

      // Bio keyword matching
      const bio = mentor.profile?.bio?.toLowerCase() || '';
      const bioMatches = menteeInterests.filter(interest => 
        bio.includes(interest)
      ).length;
      score += bioMatches * 3;

      // Location proximity (moderate weight)
      if (menteeLocation && mentor.profile?.location) {
        const mentorLocation = mentor.profile.location.toLowerCase();
        if (mentorLocation.includes(menteeLocation) || menteeLocation.includes(mentorLocation)) {
          score += 5;
        }
      }

      // Years of experience (slight preference for senior mentors)
      const experience = mentor.mentorProfile?.yearsExperience || 0;
      if (experience >= 8) score += 3;
      else if (experience >= 5) score += 2;
      else if (experience >= 3) score += 1;

      // Rate accessibility (prefer mentors in reasonable price range)
      const rate = Number(mentor.mentorProfile?.hourlyRate) || 0;
      if (rate <= 100) score += 2;
      else if (rate <= 150) score += 1;

      // Industry diversity boost (slight preference for different industries)
      const industry = mentor.mentorProfile?.industry?.toLowerCase();
      if (industry === 'technology') score += 1; // Tech is popular
      
      return {
        ...mentor,
        relevanceScore: score
      };
    });

    // Sort by score and return top recommendations
    const recommendations = scoredMentors
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 12) // Return top 12
      .map(({ relevanceScore, ...mentor }) => mentor); // Remove score from response

    return NextResponse.json({
      mentors: recommendations,
      totalPages: 1,
      currentPage: 1,
      total: recommendations.length,
      personalized: menteeInterests.length > 0
    });

  } catch (error) {
    console.error("Recommendations error:", error);
    // Fallback to popular mentors
    return getPopularMentors();
  }
}

async function getPopularMentors() {
  try {
    // Get mentors with most completed sessions (popular mentors)
    const mentors = await prisma.user.findMany({
      where: {
        role: "MENTOR",
        mentorProfile: {
          acceptingBookings: true
        }
      },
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
        },
        _count: {
          select: {
            bookingsAsMentor: {
              where: {
                status: 'COMPLETED'
              }
            }
          }
        }
      },
      orderBy: [
        {
          bookingsAsMentor: {
            _count: 'desc'
          }
        },
        {
          createdAt: 'desc'
        }
      ],
      take: 12
    });

    return NextResponse.json({
      mentors,
      totalPages: 1,
      currentPage: 1,
      total: mentors.length,
      personalized: false
    });
  } catch (error) {
    console.error("Popular mentors fallback error:", error);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}