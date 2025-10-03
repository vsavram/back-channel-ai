import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { Providers } from "@/components/providers/Providers";
import { GoogleMapsLoader } from '@/components/ui/GoogleMapsLoader';
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter"
});

export const metadata: Metadata = {
  title: "BackChannel - Connect with Industry Professionals",
  description: "Get mentorship and make connections with industry professionals",
  viewport: "width=device-width, initial-scale=1",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} min-h-screen bg-gray-50 antialiased`}>
        <Providers session={session}>
          <GoogleMapsLoader>
            <div className="flex min-h-screen flex-col">
              {children}
            </div>
          </GoogleMapsLoader>
        </Providers>
      </body>
    </html>
  );
}