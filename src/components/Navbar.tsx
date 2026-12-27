"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import {
  CalendarIcon,
  CrownIcon,
  HomeIcon,
  MicIcon,
  ShieldIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import DemoResetControls from "./DemoResetControls";

function Navbar() {
  const { user } = useUser();
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadAccountFlags() {
      try {
        const [adminResponse, demoResponse] = await Promise.all([
          fetch("/api/admin-status"),
          fetch("/api/demo-status"),
        ]);

        if (adminResponse.ok) {
          const adminData = await adminResponse.json();
          if (!cancelled) setIsAdmin(Boolean(adminData.isAdmin));
        }

        if (demoResponse.ok) {
          const demoData = await demoResponse.json();
          if (!cancelled) setIsDemo(Boolean(demoData.isDemo));
        }
      } catch {
        if (!cancelled) {
          setIsAdmin(false);
          setIsDemo(false);
        }
      }
    }

    if (user) loadAccountFlags();
    else {
      setIsAdmin(false);
      setIsDemo(false);
    }

    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 py-2 border-b border-border/50 bg-background/80 backdrop-blur-md h-16">
      <div className="max-w-7xl mx-auto flex justify-between items-center h-full gap-2">
        {/* LOGO */}
        <div className="flex items-center gap-3 sm:gap-8 min-w-0">
          <Link href="/dashboard" className="hidden sm:flex items-center gap-2">
            <Image
              src="/logo.png"
              alt="Dental Pro Logo"
              width={32}
              height={32}
              className="w-11"
            />
          </Link>

          <div className="flex items-center gap-3 sm:gap-6">
            <Link
              href="/dashboard"
              className={`flex items-center gap-2 transition-colors ${
                pathname === "/dashboard"
                  ? "text-foreground hover:text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <HomeIcon className="w-4 h-4" />
              <span className="hidden md:inline">Dashboard</span>
            </Link>

            <Link
              href="/appointments"
              className={`flex items-center gap-2 transition-colors hover:text-foreground ${
                pathname === "/appointments"
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span className="hidden md:inline">Appointments</span>
            </Link>

            <Link
              href="/voice"
              className={`flex items-center gap-2 transition-colors hover:text-foreground ${
                pathname === "/voice"
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              <MicIcon className="w-4 h-4" />
              <span className="hidden md:inline">Voice</span>
            </Link>
            <Link
              href="/pro"
              className={`flex items-center gap-2 transition-colors hover:text-foreground ${
                pathname === "/pro"
                  ? "text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              <CrownIcon className="w-4 h-4" />
              <span className="hidden md:inline">Pro</span>
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className={`flex items-center gap-2 transition-colors hover:text-foreground ${
                  pathname === "/admin"
                    ? "text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                <ShieldIcon className="w-4 h-4" />
                <span className="hidden md:inline">Admin</span>
              </Link>
            )}
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          {isDemo && <DemoResetControls />}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden lg:flex flex-col items-end">
              <span className="text-sm font-medium text-foreground">
                {user?.firstName} {user?.lastName}
              </span>
              <span className="text-xs text-muted-foreground">
                {user?.emailAddresses?.[0]?.emailAddress}
              </span>
            </div>

            <UserButton />
          </div>
        </div>
      </div>
    </nav>
  );
}
export default Navbar;
