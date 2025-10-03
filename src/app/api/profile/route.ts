// src/app/api/profile/route.ts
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
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        profile: {
          include: {
            interests: true,
            experiences: true,
            education: true,
            socialLinks: true,
          }
        },
        mentorProfile: {
          include: {
            specialties: true,
            availabilities: true,
          }
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Transform the data to match frontend expectations
    const profileData = user.profile ? {
      ...user.profile,
      interests: user.profile.interests.map(i => i.name), // Convert to string array
      goals: user.profile.goals || [], // Include goals array
    } : null;

    const mentorProfileData = user.mentorProfile ? {
      ...user.mentorProfile,
      specialties: user.mentorProfile.specialties.map(s => s.name), // Convert to string array
      hourlyRate: Number(user.mentorProfile.hourlyRate), // Convert Decimal to number
    } : null;

    return NextResponse.json({
      profile: profileData,
      mentorProfile: mentorProfileData,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await request.json();
    
    // Extract profile data
    const {
      firstName,
      lastName,
      bio,
      location,
      dateOfBirth,
      phoneNumber,
      linkedin,
      interests,
      goals,
      onboardingCompleted,
      // Mentor-specific fields
      company,
      jobTitle,
      industry,
      yearsExperience,
      hourlyRate,
      specialties,
      acceptingBookings,
    } = data;

    // Start transaction to update both profile and mentor profile if needed
    const result = await prisma.$transaction(async (tx) => {
      // First, get or create the profile to get the ID
      let existingProfile = await tx.profile.findUnique({
        where: { userId: session.user.id },
      });

      // Prepare profile data
      const profileData: any = {};
      if (firstName !== undefined) profileData.firstName = firstName;
      if (lastName !== undefined) profileData.lastName = lastName;
      if (bio !== undefined) profileData.bio = bio;
      if (location !== undefined) profileData.location = location;
      if (dateOfBirth !== undefined) profileData.dateOfBirth = dateOfBirth;
      if (phoneNumber !== undefined) profileData.phoneNumber = phoneNumber;
      if (linkedin !== undefined) profileData.linkedin = linkedin;
      if (goals !== undefined) profileData.goals = goals; // Save goals as string array
      if (onboardingCompleted !== undefined) profileData.onboardingCompleted = onboardingCompleted;

      // Update or create main profile
      const updatedProfile = await tx.profile.upsert({
        where: { userId: session.user.id },
        update: profileData,
        create: {
          userId: session.user.id,
          firstName: firstName || "",
          lastName: lastName || "",
          ...profileData,
        },
      });

      // Handle interests (relational data)
      if (interests !== undefined && Array.isArray(interests)) {
        // Delete existing interests
        await tx.interest.deleteMany({
          where: { profileId: updatedProfile.id }
        });
        
        // Create new interests
        if (interests.length > 0) {
          await tx.interest.createMany({
            data: interests.map((name: string) => ({
              profileId: updatedProfile.id,
              name: name
            }))
          });
        }
      }

      // Update mentor profile if user is a mentor and mentor data is provided
      let updatedMentorProfile = null;
      if (session.user.role === "MENTOR") {
        // Get existing mentor profile
        let existingMentorProfile = await tx.mentorProfile.findUnique({
          where: { userId: session.user.id },
        });

        const mentorData: any = {};
        if (company !== undefined) mentorData.company = company;
        if (jobTitle !== undefined) mentorData.jobTitle = jobTitle;
        if (industry !== undefined) mentorData.industry = industry;
        if (yearsExperience !== undefined) mentorData.yearsExperience = yearsExperience;
        if (hourlyRate !== undefined) mentorData.hourlyRate = hourlyRate;
        if (acceptingBookings !== undefined) mentorData.acceptingBookings = acceptingBookings;

        // Only update if there's mentor-specific data
        if (Object.keys(mentorData).length > 0) {
          updatedMentorProfile = await tx.mentorProfile.upsert({
            where: { userId: session.user.id },
            update: mentorData,
            create: {
              userId: session.user.id,
              company: company || "Not specified",
              jobTitle: jobTitle || "Not specified",
              industry: industry || "Technology",
              yearsExperience: yearsExperience || 0,
              hourlyRate: hourlyRate || 50,
              acceptingBookings: acceptingBookings || false,
              ...mentorData,
            },
          });
        }

        // Handle specialties (relational data)
        if (specialties !== undefined && Array.isArray(specialties)) {
          const mentorProfileId = updatedMentorProfile?.id || existingMentorProfile?.id;
          if (mentorProfileId) {
            // Delete existing specialties
            await tx.specialty.deleteMany({
              where: { mentorProfileId: mentorProfileId }
            });
            
            // Create new specialties
            if (specialties.length > 0) {
              await tx.specialty.createMany({
                data: specialties.map((name: string) => ({
                  mentorProfileId: mentorProfileId,
                  name: name
                }))
              });
            }
          }
        }
      }

      return { updatedProfile, updatedMentorProfile };
    });

    console.log(`✅ Profile updated for user ${session.user.id}`);

    return NextResponse.json({
      message: "Profile updated successfully",
      profile: result.updatedProfile,
      mentorProfile: result.updatedMentorProfile,
    });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}