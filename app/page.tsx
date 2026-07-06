import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import FoundingBanner from "@/components/FoundingBanner";
import HowItWorks from "@/components/HowItWorks";
import Features from "@/components/Features";
import Categories from "@/components/Categories";
import Waitlist from "@/components/Waitlist";
import FinalCta from "@/components/FinalCta";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";

export default function Home() {
  return (
    <>
      <Nav />
      <Hero />
      <FoundingBanner />
      <HowItWorks />
      <Features />
      <Categories />
      <Waitlist />
      <FinalCta />
      <Footer />
      <BackToTop />
    </>
  );
}
