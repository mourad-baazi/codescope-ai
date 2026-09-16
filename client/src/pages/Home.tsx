import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import TutorialSection from "@/components/TutorialSection";
import ArchitectureSection from "@/components/ArchitectureSection";
import TechStackSection from "@/components/TechStackSection";
import ResultsSection from "@/components/ResultsSection";
import FeaturesSection from "@/components/FeaturesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import PricingSection from "@/components/PricingSection";
import FAQSection from "@/components/FAQSection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-black text-white">
      <div className="grain"></div>
      <Header />
      <main>
        <HeroSection />
        <TutorialSection />
        <ArchitectureSection />
        <TechStackSection />
        <FeaturesSection />
        <ResultsSection />
        <HowItWorksSection />
        <PricingSection />
        <FAQSection />
      </main>
      <Footer />
    </div>
  );
}
