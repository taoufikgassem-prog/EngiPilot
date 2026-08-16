import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EngiPilot OS · Workpackage & Validation Engineering",
  description: "Engineering Operating System automobile : pilotage Workpackage, V&V système, traçabilité, HIL/SIL, automation et CI/CD.",
};

export default function RootLayout({ children }:{ children:React.ReactNode }) {
  return <html lang="fr"><body>{children}</body></html>;
}
