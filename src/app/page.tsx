import type { Metadata } from 'next';
import { getCurrentUser } from '@/lib/auth';
import { LandingNavbar } from '@/components/landing/navbar';
import { HeroSection } from '@/components/landing/hero-section';
import { ProblemSolutionSection } from '@/components/landing/problem-solution-section';
import { DetailsAndFooter } from '@/components/landing/details-and-footer';

export const metadata: Metadata = {
  title: 'FounderConnect AI — Stop Applying Into the Void. Start Talking to Founders.',
  description:
    'Discover India’s most promising startups, find founders who align with your skills, and create personalized outreach that helps you stand out — powered by AI.',
  openGraph: {
    title: 'FounderConnect AI — Indian Startup Founder Discovery & Outreach',
    description:
      'Discover relevant Indian startups, understand your compatibility with founders, and craft grounded personalized outreach.',
    type: 'website',
  },
};

export default async function LandingPage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-50 selection:bg-amber-400/20 selection:text-amber-200">
      <LandingNavbar isAuthenticated={Boolean(user)} />
      <main>
        <HeroSection />
        <ProblemSolutionSection />
        <DetailsAndFooter />
      </main>
    </div>
  );
}
