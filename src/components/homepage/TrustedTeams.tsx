"use client";
import React from 'react'
import ScrollFloat from './ScrollFloat'
import LogoLoop from './LogoLoop'

const TEAM_LOGOS = [
  { src: "/logos/Vector.svg", width: 110, height: 26, alt: "Achieve Digital Agency" },
  { src: "/logos/Group.svg", width: 120, height: 34, alt: "PlanLes" },
  { src: "/logos/Greenteam logo 1.svg", width: 96, height: 40, alt: "Green Team Duurzame Renovaties" },
  { src: "/logos/LOGO.svg", width: 120, height: 27, alt: "Buru Construction" },
  { src: "/logos/Vector2.svg", width: 120, height: 24, alt: "Algemene Horeca Reparatie Service" },
  { src: "/logos/Sharkys 1.svg", width: 100, height: 70, alt: "Sharkys Gym" },
  { src: "/logos/Layer_1.svg", width: 150, height: 51, alt: "Sushi Today" },
  { src: "/logos/Vector3.svg", width: 150, height: 32, alt: "Digital Crossover" },
];

function TrustedTeams() {
    return (
        <section className='flex flex-col z-0 max-w-315 w-full gap-5 my-2 overflow-hidden max-sm:pt-6!'>
            {/* make the h2 element vertically centered between the two sections */}
            <ScrollFloat
              as="h2"
              containerClassName="text-[clamp(1.85rem,5.5vw,3.6rem)] leading-[1.08] tracking-[-0.03em] font-serif font-medium text-[#0f0f12] text-center mb-10 flex justify-center w-full"
              textClassName="text-[clamp(1.85rem,5.5vw,3.6rem)] leading-[1.08] tracking-[-0.03em] font-serif font-medium text-[#0f0f12]"
              highlightWords={["growth-focused"]}
            >
              Trusted by growth-focused teams worldwide
            </ScrollFloat>
            <LogoLoop
              logos={TEAM_LOGOS}
              logoHeight={24}
              gap={64}
              speed={50}
              fadeOut={true}
              fadeOutColor="#fafafa"
              renderItem={(item) => {
                const logo = item as any;
                return (
                  <img
                    src={logo.src}
                    alt={logo.alt}
                    width={logo.width}
                    height={logo.height}
                    className="h-6 w-auto grayscale opacity-80"
                  />
                );
              }}
            />
        </section>
    )
}

export default TrustedTeams
