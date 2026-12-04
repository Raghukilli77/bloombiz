import { useEffect } from "react";
import { BloomAI } from "@/components/sections/BloomAI";
import { CallToAction } from "@/components/sections/CallToAction";
import { Capabilities } from "@/components/sections/Capabilities";
import { Categories } from "@/components/sections/Categories";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Navbar } from "@/components/sections/Navbar";
import { Problem } from "@/components/sections/Problem";
import { RegistrationPaths } from "@/components/sections/RegistrationPaths";
import { WelcomeBanner } from "@/components/WelcomeBanner";

export function HomePage({ anchor }: { anchor: string | null }) {
  // Scroll to an in-page section after the route renders (e.g. arriving from the login page).
  useEffect(() => {
    if (!anchor) {
      window.scrollTo({ top: 0 });
      return;
    }
    document.getElementById(anchor)?.scrollIntoView();
  }, [anchor]);

  return (
    <>
      <a href="#main" className="skip-link" onClick={(e) => {
        e.preventDefault();
        document.getElementById("main")?.focus();
        document.getElementById("main")?.scrollIntoView();
      }}>
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        <WelcomeBanner />
        <Hero />
        <Problem />
        <Capabilities />
        <HowItWorks />
        <BloomAI />
        <Categories />
        <RegistrationPaths />
        <CallToAction />
      </main>
      <Footer />
    </>
  );
}
