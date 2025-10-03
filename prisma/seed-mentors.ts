// prisma/seed-mentors.ts - Run this to add example mentors
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const exampleMentors = [
  {
    firstName: "Sarah",
    lastName: "Chen",
    email: "sarah.chen@example.com",
    bio: "Senior Software Engineer at Google with 8+ years experience in React, Node.js, and system design. I've led teams through critical product launches and love helping developers advance their careers. Specialized in scaling web applications and mentoring junior engineers.",
    location: "San Francisco, CA",
    company: "Google",
    jobTitle: "Senior Software Engineer",
    industry: "Technology",
    yearsExperience: 8,
    hourlyRate: 120,
    specialties: ["React", "Node.js", "System Design", "Team Leadership", "Career Growth", "JavaScript", "TypeScript"]
  },
  {
    firstName: "Marcus",
    lastName: "Johnson",
    email: "marcus.johnson@example.com", 
    bio: "Product Manager at Meta with expertise in user research, product strategy, and data-driven decision making. I've launched products used by millions of users and specialize in 0-to-1 product development. Passionate about helping aspiring PMs break into tech.",
    location: "New York, NY",
    company: "Meta",
    jobTitle: "Senior Product Manager", 
    industry: "Technology",
    yearsExperience: 6,
    hourlyRate: 100,
    specialties: ["Product Strategy", "User Research", "Data Analysis", "Product-Market Fit", "Growth", "Agile"]
  },
  {
    firstName: "Emily",
    lastName: "Rodriguez",
    email: "emily.rodriguez@example.com",
    bio: "Marketing Director at HubSpot specializing in digital marketing, brand strategy, and growth hacking for B2B SaaS companies. I've grown marketing teams from 2 to 20+ people and increased qualified leads by 400%. Love mentoring marketers transitioning to tech.",
    location: "Austin, TX", 
    company: "HubSpot",
    jobTitle: "Marketing Director",
    industry: "Marketing",
    yearsExperience: 10,
    hourlyRate: 95,
    specialties: ["Digital Marketing", "Brand Strategy", "Growth Hacking", "B2B SaaS", "Content Marketing", "SEO"]
  },
  {
    firstName: "David",
    lastName: "Kim",
    email: "david.kim@example.com",
    bio: "Engineering Manager at Stripe with deep expertise in fintech, distributed systems, and building high-performance teams. Previously architected payment systems handling billions in transactions. Passionate about engineering leadership and mentoring senior engineers making the transition to management.",
    location: "Seattle, WA",
    company: "Stripe", 
    jobTitle: "Engineering Manager",
    industry: "Technology",
    yearsExperience: 12,
    hourlyRate: 140,
    specialties: ["Engineering Management", "Distributed Systems", "Fintech", "System Architecture", "Team Building", "Python", "Go"]
  },
  {
    firstName: "Lisa",
    lastName: "Wang",
    email: "lisa.wang@example.com",
    bio: "UX Design Lead at Airbnb with 7 years experience in user-centered design, design systems, and cross-functional collaboration. I've designed experiences used by millions of travelers worldwide. Specialized in helping junior designers develop their craft and portfolio.",
    location: "Los Angeles, CA",
    company: "Airbnb",
    jobTitle: "Senior UX Designer", 
    industry: "Technology",
    yearsExperience: 7,
    hourlyRate: 110,
    specialties: ["UX Design", "Design Systems", "User Research", "Prototyping", "Figma", "Design Leadership"]
  },
  {
    firstName: "Jordan",
    lastName: "Thompson", 
    email: "jordan.thompson@example.com",
    bio: "Data Scientist at Netflix working on recommendation algorithms and machine learning at scale. PhD in Computer Science with expertise in deep learning, MLOps, and statistical modeling. Passionate about making ML accessible and mentoring career-changers into data science.",
    location: "San Jose, CA",
    company: "Netflix",
    jobTitle: "Senior Data Scientist",
    industry: "Technology", 
    yearsExperience: 5,
    hourlyRate: 130,
    specialties: ["Machine Learning", "Data Science", "Python", "TensorFlow", "MLOps", "Statistics", "Deep Learning"]
  },
  {
    firstName: "Alex",
    lastName: "Patel", 
    email: "alex.patel@example.com",
    bio: "VP of Sales at Salesforce with 15+ years experience in enterprise sales, sales team scaling, and revenue operations. I've built sales organizations from startup to IPO and generated over $100M in pipeline. Specialized in helping sales professionals advance to leadership roles.",
    location: "Chicago, IL",
    company: "Salesforce",
    jobTitle: "VP of Sales",
    industry: "Sales", 
    yearsExperience: 15,
    hourlyRate: 150,
    specialties: ["Enterprise Sales", "Sales Leadership", "Revenue Operations", "Team Scaling", "SaaS Sales", "CRM"]
  },
  {
    firstName: "Maya",
    lastName: "Singh",
    email: "maya.singh@example.com", 
    bio: "Investment Banking VP at Goldman Sachs specializing in technology M&A and growth equity. I've advised on over $5B in transactions and helped dozens of startups navigate funding rounds. Passionate about helping finance professionals break into tech and venture capital.",
    location: "New York, NY",
    company: "Goldman Sachs",
    jobTitle: "Vice President", 
    industry: "Finance",
    yearsExperience: 9,
    hourlyRate: 200,
    specialties: ["Investment Banking", "M&A", "Financial Modeling", "Venture Capital", "Private Equity", "Fintech"]
  },
  {
    firstName: "Ryan",
    lastName: "O'Connor",
    email: "ryan.oconnor@example.com",
    bio: "DevOps Engineer at Kubernetes (Google) with expertise in cloud infrastructure, containerization, and CI/CD pipelines. I help organizations migrate to cloud-native architectures and build resilient systems. Love mentoring engineers looking to specialize in infrastructure and platform engineering.",
    location: "Denver, CO", 
    company: "Google",
    jobTitle: "Staff DevOps Engineer",
    industry: "Technology",
    yearsExperience: 8,
    hourlyRate: 125,
    specialties: ["DevOps", "Kubernetes", "AWS", "Docker", "Terraform", "CI/CD", "Infrastructure"]
  },
  {
    firstName: "Priya",
    lastName: "Sharma",
    email: "priya.sharma@example.com",
    bio: "Consulting Partner at McKinsey & Company with expertise in digital transformation, strategy, and operations improvement. I've helped Fortune 500 companies optimize their operations and navigate technological disruption. Passionate about mentoring consultants and helping professionals transition into consulting.",
    location: "Boston, MA",
    company: "McKinsey & Company", 
    jobTitle: "Partner",
    industry: "Consulting",
    yearsExperience: 12,
    hourlyRate: 180,
    specialties: ["Strategy Consulting", "Digital Transformation", "Operations", "Change Management", "Business Strategy"]
  }
];

async function seedMentors() {
  console.log("🌱 Seeding example mentors...");

  const mentorPassword = await bcrypt.hash("password123", 10);

  for (const mentorData of exampleMentors) {
    try {
      // Create user with profile and mentor profile
      const mentor = await prisma.user.create({
        data: {
          email: mentorData.email,
          password: mentorPassword,
          role: "MENTOR",
          profile: {
            create: {
              firstName: mentorData.firstName,
              lastName: mentorData.lastName,
              bio: mentorData.bio,
              location: mentorData.location,
            },
          },
          mentorProfile: {
            create: {
              company: mentorData.company,
              jobTitle: mentorData.jobTitle,
              industry: mentorData.industry,
              yearsExperience: mentorData.yearsExperience,
              hourlyRate: mentorData.hourlyRate,
              acceptingBookings: true,
            },
          },
        },
        include: {
          mentorProfile: true,
        },
      });

      // Add specialties
      await prisma.specialty.createMany({
        data: mentorData.specialties.map(specialty => ({
          mentorProfileId: mentor.mentorProfile!.id,
          name: specialty
        }))
      });

      console.log(`✅ Created mentor: ${mentorData.firstName} ${mentorData.lastName}`);
    } catch (error) {
      console.error(`❌ Failed to create mentor: ${mentorData.firstName} ${mentorData.lastName}`, error);
    }
  }

  console.log("🎉 Mentor seeding completed!");
}

// Run this function
seedMentors()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

export default seedMentors;