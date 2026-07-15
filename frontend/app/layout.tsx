import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "../components/AppShell";

export const metadata: Metadata = {
  title: "CollegeCompass | Indian College Discovery & Support Platform (MVP)",
  description: "Discover top universities, compare program fees side-by-side, check admission cutoff predictors, and seek career advice from live AI study counselors.",
  keywords: "College Discovery, College Compass, Admission Predictor, Cutoffs, Higher Education, Student Community Forum, Scholarships",
};

import Providers from "./providers";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
