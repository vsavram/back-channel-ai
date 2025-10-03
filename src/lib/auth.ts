// src/lib/auth.ts
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: {
            profile: true,
            mentorProfile: true,
          }
        });

        if (!user || !await bcrypt.compare(credentials.password, user.password)) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          role: user.role,
          name: user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : user.email,
          isNewUser: !user.profile?.onboardingCompleted, // Track if user needs onboarding
        };
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
    signOut: "/",
    error: "/login?error=AuthError",
  },
  callbacks: {
    async redirect({ url, baseUrl, user }) {
      // Handle post-login redirects more intelligently
      
      // If user is signing in for the first time or hasn't completed onboarding
      if (user?.isNewUser) {
        if (user.role === "MENTOR") {
          return `${baseUrl}/profile/setup?welcome=true`;
        } else {
          return `${baseUrl}/profile/setup?welcome=true`;
        }
      }
      
      // If redirecting from a protected page, go back to that page
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      
      // If callback URL is on the same origin, allow it
      if (new URL(url).origin === baseUrl) return url;
      
      // Default redirect to dashboard
      return `${baseUrl}/dashboard`;
    },
    
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.isNewUser = user.isNewUser;
      }
      
      // Handle session updates
      if (trigger === "update" && session) {
        return { ...token, ...session };
      }
      
      return token;
    },
    
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.isNewUser = token.isNewUser as boolean;
      }
      return session;
    }
  },
  
  events: {
    async signIn({ user, account, profile, isNewUser }) {
      console.log(`✅ User signed in: ${user.email} (${user.role})`);
      
      // Log first-time sign ins
      if (isNewUser || user.isNewUser) {
        console.log(`🎉 New user first sign-in: ${user.email}`);
      }
    },
    
    async signOut({ session, token }) {
      console.log(`👋 User signed out: ${token?.email || 'unknown'}`);
    }
  },
  
  debug: process.env.NODE_ENV === "development",
  secret: process.env.NEXTAUTH_SECRET,
};