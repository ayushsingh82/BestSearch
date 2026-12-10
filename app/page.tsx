import Hero from "./components/Hero";
import PixelDivider from "./components/PixelDivider";
import Features from "./components/Features";
import HowItWorks from "./components/HowItWorks";
import Stats from "./components/Stats";
import Bento from "./components/Bento";
import Comparison from "./components/Comparison";
import Showcase from "./components/Showcase";
import FAQ from "./components/FAQ";
import Pricing from "./components/Pricing";

export default function Home() {
  return (
    <main className="flex w-full flex-col bg-background pt-[76px]">
      <Hero />
      <PixelDivider />
      <Features />
      <div className="section-dark">
        <HowItWorks />
      </div>
      <Stats />
      <Bento />
      <Comparison />
      <div className="section-dark">
        <Showcase />
      </div>
      <FAQ />
      <Pricing />
    </main>
  );
}
