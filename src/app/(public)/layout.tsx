import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "Prenota il tuo soggiorno - Property Manager",
  description: "Prenota direttamente e risparmia sulle commissioni. Case vacanza selezionate per il tuo soggiorno perfetto.",
};

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      {children}
    </div>
  );
}
