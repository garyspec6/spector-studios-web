import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Call sheets & hours | Spector Studios",
  description:
    "Upload signed call sheets and log the hours you worked on each one for union applications.",
};

export default function HoursLayout({ children }: { children: React.ReactNode }) {
  return children;
}
