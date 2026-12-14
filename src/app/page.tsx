import HeroBooking from "@/features/marketing/components/home/HeroBooking";
import ServicesSection from "@/features/marketing/components/home/ServicesSection";
import TrustFeatures from "@/features/marketing/components/home/TrustFeatures";
import WhyChooseUs from "@/features/marketing/components/home/WhyChooseUs";
import HowItWorks from "@/features/marketing/components/home/HowItWorks";
import FleetSection from "@/features/marketing/components/home/FleetSection";
import AboutSection from "@/features/marketing/components/home/AboutSection";
import Testimonials from "@/features/marketing/components/home/Testimonials";
import AppDownload from "@/features/marketing/components/home/AppDownload";
import FaqSection from "@/features/marketing/components/home/FaqSection";
import CtaBanner from "@/features/marketing/components/home/CtaBanner";
export default function HomePage() {
  return (
    <>
      <HeroBooking />

      <TrustFeatures />
      <ServicesSection />
      <WhyChooseUs />
      <HowItWorks />
      <FleetSection />
      <AboutSection />
      <Testimonials />
      <AppDownload />
      <FaqSection />
      <CtaBanner />
    </>
  );
}
