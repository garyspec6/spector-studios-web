import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Call sheets & hours | Spector Studios",
  description:
    "Upload a signed call sheet with every hours entry. Hours cannot be submitted without one.",
};

export default function HoursLayout({ children }: { children: React.ReactNode }) {
  return children;
}
