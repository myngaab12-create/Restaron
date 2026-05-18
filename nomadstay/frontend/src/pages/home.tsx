import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { Rooms } from "@/components/rooms";
import { FoodOrdering } from "@/components/food-ordering";
import { About } from "@/components/about";
import { Reviews } from "@/components/reviews";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { AiAssistant } from "@/components/ai-assistant";

export default function Home() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary/30">
      <Navbar />
      <Hero />
      <Rooms />
      <About />
      <FoodOrdering />
      <Reviews />
      <Contact />
      <Footer />
      <AiAssistant />
    </div>
  );
}
