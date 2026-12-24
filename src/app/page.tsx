import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import Hero from "@/components/home/hero";
import WasteCategories from "@/components/home/waste-categories";
import WhyChooseUs from "@/components/home/why-choose-us";
import HowItWorks from "@/components/home/how-it-works";
import RecyclingAwareness from "@/components/home/recycling-awareness";
import EnvironmentalImpact from "@/components/home/environmental-impact";
import FAQ from "@/components/home/faq";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-[#10221b]">

      <Navbar/>

      <main>
        <Hero/>
        <WasteCategories/>
        <WhyChooseUs/>
        <HowItWorks/>
        <RecyclingAwareness/>
        <EnvironmentalImpact/>
        <FAQ/>
      </main>

      <Footer/>

    </div>
  );
}
