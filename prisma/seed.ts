import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create mentee user
  const menteePassword = await bcrypt.hash("password123", 10);
  const mentee = await prisma.user.create({
    data: {
      email: "mentee@example.com",
      password: menteePassword,
      role: "MENTEE",
      profile: {
        create: {
          firstName: "John",
          lastName: "Doe",
          bio: "Aspiring software engineer looking to grow my career",
          location: "New York, NY",
        },
      },
    },
  });

  // Create mentor users with included relations
  const mentorPassword = await bcrypt.hash("password123", 10);
  
  const mentor1 = await prisma.user.create({
    data: {
      email: "sarah@google.com",
      password: mentorPassword,
      role: "MENTOR",
      profile: {
        create: {
          firstName: "Sarah",
          lastName: "Johnson",
          bio: "Senior Software Engineer with 8+ years experience in React, Node.js, and system design. I love helping developers advance their careers.",
          location: "San Francisco, CA",
        },
      },
      mentorProfile: {
        create: {
          company: "Google",
          jobTitle: "Senior Software Engineer",
          industry: "Technology",
          yearsExperience: 8,
          hourlyRate: 120,
          acceptingBookings: true,
        },
      },
    },
    include: {
      mentorProfile: true,
    },
  });

  const mentor2 = await prisma.user.create({
    data: {
      email: "michael@meta.com",
      password: mentorPassword,
      role: "MENTOR",
      profile: {
        create: {
          firstName: "Michael",
          lastName: "Chen",
          bio: "Product Manager at Meta with expertise in user research, product strategy, and data-driven decision making.",
          location: "New York, NY",
        },
      },
      mentorProfile: {
        create: {
          company: "Meta",
          jobTitle: "Senior Product Manager",
          industry: "Technology",
          yearsExperience: 6,
          hourlyRate: 100,
          acceptingBookings: true,
        },
      },
    },
    include: {
      mentorProfile: true,
    },
  });

  const mentor3 = await prisma.user.create({
    data: {
      email: "emily@hubspot.com",
      password: mentorPassword,
      role: "MENTOR",
      profile: {
        create: {
          firstName: "Emily",
          lastName: "Rodriguez",
          bio: "Marketing Director specializing in digital marketing, brand strategy, and growth hacking for B2B SaaS companies.",
          location: "Austin, TX",
        },
      },
      mentorProfile: {
        create: {
          company: "HubSpot",
          jobTitle: "Marketing Director",
          industry: "Marketing",
          yearsExperience: 10,
          hourlyRate: 95,
          acceptingBookings: true,
        },
      },
    },
    include: {
      mentorProfile: true,
    },
  });

  // Add specialties for mentors
  await prisma.specialty.createMany({
    data: [
      { mentorProfileId: mentor1.mentorProfile!.id, name: "React" },
      { mentorProfileId: mentor1.mentorProfile!.id, name: "Node.js" },
      { mentorProfileId: mentor1.mentorProfile!.id, name: "System Design" },
      { mentorProfileId: mentor1.mentorProfile!.id, name: "Career Growth" },
      
      { mentorProfileId: mentor2.mentorProfile!.id, name: "Product Strategy" },
      { mentorProfileId: mentor2.mentorProfile!.id, name: "User Research" },
      { mentorProfileId: mentor2.mentorProfile!.id, name: "Data Analysis" },
      
      { mentorProfileId: mentor3.mentorProfile!.id, name: "Digital Marketing" },
      { mentorProfileId: mentor3.mentorProfile!.id, name: "Brand Strategy" },
      { mentorProfileId: mentor3.mentorProfile!.id, name: "Growth Hacking" },
      { mentorProfileId: mentor3.mentorProfile!.id, name: "B2B SaaS" },
    ],
  });

  // Add availability for mentors (weekdays 9 AM - 5 PM)
  for (const mentor of [mentor1, mentor2, mentor3]) {
    for (let day = 1; day <= 5; day++) { // Monday to Friday
      await prisma.availability.create({
        data: {
          mentorProfileId: mentor.mentorProfile!.id,
          dayOfWeek: day,
          startTime: "09:00",
          endTime: "17:00",
          timezone: "America/New_York",
        },
      });
    }
  }

  // Create some sample bookings
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(14, 0, 0, 0); // 2 PM tomorrow

  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  nextWeek.setHours(10, 0, 0, 0); // 10 AM next week

  await prisma.booking.createMany({
    data: [
      {
        menteeId: mentee.id,
        mentorId: mentor1.id,
        status: "PENDING",
        duration: 30,
        scheduledAt: tomorrow,
        notes: "Looking forward to discussing React best practices",
      },
      {
        menteeId: mentee.id,
        mentorId: mentor2.id,
        status: "ACCEPTED",
        duration: 15,
        scheduledAt: nextWeek,
        meetingLink: `${process.env.NEXT_PUBLIC_URL}/meetings/sample`,
        notes: "Want to learn about product management career path",
      },
    ],
  });

  console.log("✅ Database seeded successfully!");
  console.log("👤 Mentee login: mentee@example.com / password123");
  console.log("👤 Mentor logins:");
  console.log("   - sarah@google.com / password123");
  console.log("   - michael@meta.com / password123");
  console.log("   - emily@hubspot.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });