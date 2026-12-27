import Navbar from "@/components/Navbar";
import HeroVideo from "@/components/HeroVideo";
import AboutIFC from "@/components/AboutIFC";
import GuestsShowcase from "@/components/GuestsShowcase";
import ShareeahDept from "@/components/ShareeahDept";
import VideoShowcase from "@/components/VideoShowcase";
import GalleryShowcase from "@/components/GalleryShowcase";
import ResearchPapers from "@/components/ResearchPapers";
import Footer from "@/components/Footer";
import QuizFloatingButton from "@/components/QuizFloatingButton";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-[#f5f5f7] text-[#1d1d1f] selection:bg-[#047857] selection:text-white">
      {/* Navigation Header */}
      <Navbar />

      {/* Hero Video Section (100dvh full view on mobile, lap, tv) */}
      <HeroVideo />

      {/* About IFC Section with highlighted animated typography */}
      <AboutIFC />

      {/* Distinguished Conference Guests (Top 3 + See All) */}
      <GuestsShowcase />

      {/* Shari'ah Department Section (2-Year PG, Usra, Muamala, 4 Classes) */}
      <ShareeahDept />

      {/* Latest News & YouTube Video Showcase (5 Highlighted Season 1 Videos) */}
      <VideoShowcase />

      {/* Modern Grid Gallery Section (5 Highlighted Images) */}
      <GalleryShowcase />

      {/* PDF Research Papers Section (Read Now & Download) */}
      <ResearchPapers />

      {/* Comprehensive Campus & Department Footer */}
      <Footer />

      {/* Floating Register Button + Choice Modal (Bottom-Right) */}
      <QuizFloatingButton />
    </main>
  );
}
