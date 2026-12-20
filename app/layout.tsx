import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "D&D & Data Science",
  description: "A game combining dungeons and dragons with data science",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, backgroundColor: "#000000" }}>{children}</body>
    </html>
  );
}
