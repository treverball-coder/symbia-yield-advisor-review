import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/shell/AppShell";

export const metadata: Metadata = {
  title: "Symbia Yield Dynamic Sandbox",
  description: "Synthetic local demonstration of prevention economics pathway logic for Symbia Yield."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en"><body><AppShell>{children}</AppShell></body></html>
  );
}
