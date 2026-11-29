import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import { AuthProvider } from "@/components/auth/auth-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Career OS — AI-powered career development",
    template: "%s · Career OS",
  },
  description:
    "Turn a target role into a week-by-week plan. AI skill-gap analysis, personalised roadmaps, portfolio projects and progress tracking.",
  applicationName: "Career OS",
  keywords: [
    "career development",
    "skill gap analysis",
    "AI roadmap",
    "learning plan",
    "portfolio projects",
  ],
  authors: [{ name: "Career OS" }],
  openGraph: {
    title: "Career OS — AI-powered career development",
    description:
      "AI skill-gap analysis, a personalised week-by-week roadmap and portfolio projects for your target role.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#070c18",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${sora.variable} min-h-screen font-sans`}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
