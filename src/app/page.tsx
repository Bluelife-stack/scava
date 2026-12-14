import FloatingHeader from "@/components/FloatingHeader";
import HeroStage from "@/components/HeroStage";
import EditorialBento from "@/components/EditorialBento";
import SignatureShowcase from "@/components/SignatureShowcase";
import QuickAndFullMenu from "@/components/QuickAndFullMenu";
import CourtShowcase3D from "@/components/CourtShowcase3D";
import VenueAndStorytelling from "@/components/VenueAndStorytelling";
import VenueBreather from "@/components/VenueBreather";
import CommunityAndMemberships from "@/components/CommunityAndMemberships";
import EventsAndFaq from "@/components/EventsAndFaq";
import MarqueeFooter from "@/components/MarqueeFooter";

export default function ScavaHomePage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--color-taupe)]">
      <FloatingHeader />
      <main id="main-content">
        <HeroStage />
        <EditorialBento />
        <SignatureShowcase />
        <QuickAndFullMenu />
        <CourtShowcase3D />
        <VenueAndStorytelling />
        <VenueBreather />
        <CommunityAndMemberships />
        <EventsAndFaq />
      </main>
      <MarqueeFooter />
    </div>
  );
}
