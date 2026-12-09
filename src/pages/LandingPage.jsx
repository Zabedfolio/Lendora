import Hero from '../components/landing/Hero';
import HowItWorks from '../components/landing/HowItWorks';
import TrustSecurity from '../components/landing/TrustSecurity';
import CategoriesShowcase from '../components/landing/CategoriesShowcase';
import FeaturedGearGrid from '../components/landing/FeaturedGearGrid';
import AvailabilityShowcase from '../components/landing/AvailabilityShowcase';
import ComparisonMatrix from '../components/landing/ComparisonMatrix';
import ListerCalculator from '../components/landing/ListerCalculator';
import CircularEconomyImpact from '../components/landing/CircularEconomyImpact';
import CommunityStories from '../components/landing/CommunityStories';
import FaqSection from '../components/landing/FaqSection';
import FinalCtaBanner from '../components/landing/FinalCtaBanner';

export default function LandingPage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <TrustSecurity />
      <CategoriesShowcase />
      <FeaturedGearGrid />
      <AvailabilityShowcase />
      <ComparisonMatrix />
      <ListerCalculator />
      <CircularEconomyImpact />
      <CommunityStories />
      <FaqSection />
      <FinalCtaBanner />
    </>
  );
}
