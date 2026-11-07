import CategorySection from '../components/home/CategorySection';
import CustomerTrust from '../components/home/CustomerTrust';
import FeaturedProducts from '../components/home/FeaturedProducts';
import HeroSection from '../components/home/HeroSection';
import Newsletter from '../components/home/Newsletter';
import PromoBanner from '../components/home/PromoBanner';
import TrustStrip from '../components/home/TrustStrip';
import WhyChooseUs from '../components/home/WhyChooseUs';

function Home() {
  return (
    <>
      <HeroSection />
      <TrustStrip />
      <CategorySection />
      <FeaturedProducts />
      <PromoBanner />
      <WhyChooseUs />
      <CustomerTrust />
      <Newsletter />
    </>
  );
}

export default Home;
