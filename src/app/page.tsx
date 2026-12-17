import Benefits from "@/components/Benefits";
import CabinetInfo from "@/components/CabinetInfo";
import CtaBand from "@/components/CtaBand";
import Faq from "@/components/Faq";
import Hero from "@/components/Hero";
import Packages from "@/components/Packages";
import Steps from "@/components/Steps";
import VideoSample from "@/components/VideoSample";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Packages home />
      <Steps />
      <VideoSample />
      <Benefits />
      <CabinetInfo />
      <Faq />
      <CtaBand />
    </main>
  );
}
