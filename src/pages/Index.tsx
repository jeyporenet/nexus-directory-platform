
import { HeroSection } from "@/components/home/HeroSection";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { FeaturedListings } from "@/components/home/FeaturedListings";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ImageDebugger } from "@/components/debug/ImageDebugger";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <CategoryGrid />
        <FeaturedListings />
        
        {/* Temporary debug section - remove this later */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold mb-8 text-center text-red-600">
              DEBUG: Image Analysis (Remove this section later)
            </h2>
            <ImageDebugger />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
