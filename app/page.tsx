import Navbar from "./components/Navbar";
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
import FinalCTA from "./components/FinalCTA";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <main className="flex w-full flex-col bg-background pt-[60px]">
      <Navbar />
      <Hero />
      <PixelDivider />
      <Features />
      <HowItWorks />
      <Stats />
      <Bento />
      <Comparison />
      <Showcase />
      <FAQ />
      <Pricing />
      <FinalCTA />
      <Footer />
    </main>
  );
}
