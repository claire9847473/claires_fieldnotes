
import Sidebar from "@/components/layout/Sidebar";
import MapCanvas from "@/components/map/MapCanvas";
import DetailPanel from "@/components/memories/DetailPanel";

export default function Home() {
  return (
    <main className="flex min-h-screen bg-[#f5f4ef]">
      {/* Left: Navigation */}
      <Sidebar />

      {/* Center: Map */}
      <MapCanvas />

      {/* Right: Detail Panel */}
      <DetailPanel />
    </main>
  );
}
