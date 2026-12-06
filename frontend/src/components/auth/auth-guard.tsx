"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useCurrentUser } from "@/hooks/use-current-user";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoaded, isSignedIn } = useAuth();
  const [mounted, setMounted] = useState(false);

  // We need to fetch the local user profile to check onboarding_completed
  const { data: user, isLoading: isUserLoading, isError, failureCount } = useCurrentUser(isLoaded && Boolean(isSignedIn));

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && isLoaded) {
      if (!isSignedIn) {
        // Clerk confirms user is not signed in — redirect
        router.replace("/sign-in");
      } else if (!isUserLoading && isError && failureCount >= 2) {
        // Only redirect to sign-in if API failed multiple times AND Clerk says we're signed in
        // This prevents redirect loops during initialization
        // The user IS authenticated via Clerk but the backend can't be reached
        console.warn("[AuthGuard] Backend /users/me failed after retries. User is Clerk-authenticated but backend sync failed.");
        // Don't redirect to sign-in — that would cause a loop since Clerk says user IS signed in
        // Instead, show a degraded state or just let the page render
      } else if (user && user.onboarding_completed === false && !pathname.startsWith("/onboarding")) {
        router.replace("/onboarding/profile");
      } else if (user && user.onboarding_completed === true && pathname.startsWith("/onboarding")) {
        router.replace("/dashboard");
      }
    }
  }, [mounted, isLoaded, isSignedIn, isUserLoading, isError, failureCount, user, router, pathname]);

  // Handle loading state — SABLE Bone/Ink rectangular loader
  if (!mounted || !isLoaded || (isSignedIn && isUserLoading)) {
    return (
      <div className="flex flex-col h-screen w-full items-center justify-center bg-[#EFEDE8] text-[#101010] relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-center gap-6">
          <div className="w-16 h-16 rounded-none bg-[#101010] border border-[#101010] flex items-center justify-center relative overflow-hidden">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-[#EFEDE8] relative z-10">
              <path d="M12 2L3 7L12 12L21 7L12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter"/>
              <path d="M3 17L12 22L21 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter"/>
              <path d="M3 12L12 17L21 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter"/>
            </svg>
          </div>
          <div className="flex flex-col items-center gap-2.5">
            <div className="h-3 w-36 bg-[#DCD9D3] rounded-none skeleton-shimmer" />
            <span className="sable-lbl text-[#8A8781]">VERIFYING SESSION</span>
          </div>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return null;
  }

  // Prevent flashing protected content while redirecting
  if (user && user.onboarding_completed === false && !pathname.startsWith("/onboarding")) {
    return null;
  }

  if (user && user.onboarding_completed === true && pathname.startsWith("/onboarding")) {
    return null;
  }

  // Session is valid — render children even if backend sync had transient errors
  return <>{children}</>;
}
