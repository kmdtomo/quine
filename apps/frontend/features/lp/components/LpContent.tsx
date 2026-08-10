"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useConvexAuth } from "@convex-dev/auth/react";

import { SigninModal } from "@/features/auth/components/SigninModal";

import styles from "../lp.module.css";
import { useLpSectionScroll } from "../use-lp-section-scroll";
import { DiscoverySection } from "./DiscoverySection";
import { FinalCtaSection } from "./FinalCtaSection";
import { HeroSection } from "./HeroSection";
import { LpFooter } from "./LpFooter";
import { LpHeader } from "./LpHeader";
import { ProductSection } from "./ProductSection";
import { ProfileSection } from "./ProfileSection";
import { TechHubSection } from "./TechHubSection";

type LpContentProps = {
  initialSignupOpen?: boolean;
  signupCloseHref?: string;
};

const SCROLL_TARGET_SELECTOR = [
  `.${styles.stage}`,
  `.${styles.section}`,
  `.${styles.footer}`,
].join(", ");

export function LpContent({
  initialSignupOpen = false,
  signupCloseHref,
}: LpContentProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const [signupOpen, setSignupOpen] = useState(initialSignupOpen);

  useLpSectionScroll({
    enabled: !signupOpen,
    targetSelector: SCROLL_TARGET_SELECTOR,
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add(styles.lpScrollSnap);

    return () => root.classList.remove(styles.lpScrollSnap);
  }, []);

  function handleSignupIntent() {
    if (isLoading) {
      return;
    }

    if (isAuthenticated) {
      router.push("/onboarding");
      return;
    }

    setSignupOpen(true);
  }

  function handleSignupOpenChange(open: boolean) {
    setSignupOpen(open);
    if (!open && signupCloseHref) {
      router.replace(signupCloseHref);
    }
  }

  return (
    <>
      <LpHeader onSignupOpen={handleSignupIntent} />
      <main className={styles.lp}>
        <HeroSection onSignupOpen={handleSignupIntent} />
        <ProfileSection />
        <ProductSection />
        <DiscoverySection />
        <TechHubSection />
        <FinalCtaSection onSignupOpen={handleSignupIntent} />
        <LpFooter />
      </main>
      <SigninModal
        open={signupOpen}
        redirectTo="/onboarding"
        onOpenChange={handleSignupOpenChange}
      />
    </>
  );
}
