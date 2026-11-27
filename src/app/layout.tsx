import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "MD. Shorif Mia | Cybersecurity Researcher & VAPT Enthusiast",
  description:
    "Personal portfolio of MD. Shorif Mia, showcasing cybersecurity projects, VAPT, security research, education, achievements, and technical expertise.",
  keywords: [
    "MD. Shorif Mia",
    "Cybersecurity Researcher",
    "VAPT",
    "Penetration Testing",
    "Security Research",
    "Portfolio",
    "CSE Student",
  ],
  authors: [{ name: "MD. Shorif Mia" }],
  openGraph: {
    title: "MD. Shorif Mia | Cybersecurity Researcher & VAPT Enthusiast",
    description:
      "Personal portfolio of MD. Shorif Mia, showcasing cybersecurity projects, VAPT, security research, education, achievements, and technical expertise.",
    type: "website",
    locale: "en_US",
    siteName: "MD. Shorif Mia Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "MD. Shorif Mia | Cybersecurity Researcher & VAPT Enthusiast",
    description:
      "Personal portfolio of MD. Shorif Mia, showcasing cybersecurity projects, VAPT, security research, education, achievements, and technical expertise.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#080909] text-white antialiased">
        {children}
      </body>
    </html>
  );
}
