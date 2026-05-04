import { Cta } from '@/components/landing/Cta';
import { FAQ } from '@/components/landing/FAQ';
import { Footer } from '@/components/landing/Footer';
import { Hero } from '@/components/landing/Hero';
import { Items } from '@/components/landing/Items';
import { Logos } from '@/components/landing/Logos';
import { Navbar } from '@/components/landing/Navbar';
import { Pricing } from '@/components/landing/Pricing';
import { Stats } from '@/components/landing/Stats';

export default async function LandingPage() {
  return (
    <>
      <Navbar user={null} />
      <Hero />
      <Logos />
      <Items />
      <Stats />
      <Pricing user={null} subscription={null} />
      <FAQ />
      <Cta />
      <Footer />
    </>
  );
}
