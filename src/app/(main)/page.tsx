import Cta from "@/components/homepage/Cta";
import Faqs from "@/components/homepage/Faqs";
import HeroSection from "@/components/homepage/HeroSection";
import HowItWorks from "@/components/homepage/HowItWorks";
import Pricing from "@/components/homepage/Pricing";
import Testimonials from "@/components/homepage/Testimonials";
import TrustedTeams from "@/components/homepage/TrustedTeams";
import WhatIsCopilot from "@/components/homepage/WhatIsCopilot";
import RibbonsLazy from "@/components/homepage/RibbonsLazy";
import Snowfall from "@/components/homepage/Snowfall";
import { getPublicPlans } from "@/lib/publicPlans";

export default async function HomePage() {
  const plans = await getPublicPlans();

  return (
    <div
      style={{
        fontFamily: "'DM Sans', system-ui, sans-serif",
        background: "#fafafa",
        color: "#0f0f12",
        overflowX: "hidden",
      }}
      className="flex flex-col gap-0 items-center relative"
    >
      <RibbonsLazy />
      <Snowfall />

      {/* ── Hero ── */}
      <HeroSection />
      <TrustedTeams />
      <WhatIsCopilot />
      <HowItWorks />

      {/* ── Testimonials ── */}

      <Testimonials />

      {/* ── Pricing ── */}
      <Pricing plans={plans} />

      {/* ── FAQ ── */}
      <Faqs />

      {/* ── CTA ── */}
      <Cta />
    </div>
  );
}
