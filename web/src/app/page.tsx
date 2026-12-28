import { LandingHeader } from "@/features/landing-header";
import { Hero } from "@/features/hero";
import { InteractiveDemo } from "@/features/interactive-demo";
import { FeatureArchitecture } from "@/features/feature-architecture";
import { InstallGuide } from "@/features/install-guide";
import { ShortcutsReference } from "@/features/shortcuts-reference";
import { LandingFooter } from "@/features/landing-footer";

export default function HomePage() {
  return (
    <>
      <LandingHeader />
      <main>
        <Hero />
        <InteractiveDemo />
        <FeatureArchitecture />
        <InstallGuide />
        <ShortcutsReference />
      </main>
      <LandingFooter />
    </>
  );
}
