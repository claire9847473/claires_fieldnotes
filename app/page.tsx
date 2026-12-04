
"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import MapCanvas from "@/components/map/MapCanvas";
import DetailPanel from "@/components/memories/DetailPanel";
import CreateEntry from "@/components/memories/CreateEntry";
import MemoryDetail from "@/components/memories/MemoryDetail";
import type { Memory, Coordinates } from "@/data/memories";
import {
  getMemories,
  saveMemory,
  deleteMemory,
} from "@/data/memories";

type LocationSelection = {
  name: string;
  coordinates: Coordinates;
  locationId: string | null;
};

type LocationGroup = {
  key: string;
  name: string;
  coordinates: Coordinates;
  memories: Memory[];
};

export default function Home() {
  const [showCreateEntry, setShowCreateEntry] = useState(false);
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [memories, setMemories] = useState<Memory[]>([]);

  const [pickingLocation, setPickingLocation] = useState(false);
  const [selectedMapLocation, setSelectedMapLocation] =
    useState<LocationSelection | null>(null);

  const [selectedLocationGroup, setSelectedLocationGroup] =
    useState<LocationGroup | null>(null);

  useEffect(() => {
    setMemories(getMemories());
  }, []);

  const handleSave = (memory: Memory) => {
    try {
      saveMemory(memory);

      setMemories((previous) => [
        memory,
        ...previous.filter((item) => item.id !== memory.id),
      ]);

      setShowCreateEntry(false);
      setEditingMemory(null);
      setPickingLocation(false);
      setSelectedMapLocation(null);

      if (selectedMemory?.id === memory.id) {
        setSelectedMemory(memory);
      }

      if (selectedLocationGroup) {
        setSelectedLocationGroup(null);
      }
    } catch (error) {
      console.error("Failed to save memory:", error);
      alert("Unable to save. Your browser storage may be full.");
    }
  };

  const handleEdit = (memory: Memory) => {
    setSelectedMapLocation(null);
    setEditingMemory(memory);
    setShowCreateEntry(true);
    setSelectedLocationGroup(null);
  };

  const handleDelete = (id: string) => {
    try {
      deleteMemory(id);

      setMemories((previous) =>
        previous.filter((memory) => memory.id !== id)
      );

      if (selectedMemory?.id === id) {
        setSelectedMemory(null);
      }

      setSelectedLocationGroup((previous) => {
        if (!previous) return null;

        const remaining = previous.memories.filter(
          (memory) => memory.id !== id
        );

        return remaining.length
          ? { ...previous, memories: remaining }
          : null;
      });

      setShowCreateEntry(false);
      setEditingMemory(null);
    } catch (error) {
      console.error("Failed to delete memory:", error);
      alert("Unable to delete this entry.");
    }
  };

  const closeEditor = () => {
    setShowCreateEntry(false);
    setEditingMemory(null);
    setPickingLocation(false);
    setSelectedMapLocation(null);
  };

  const handleMapLocationPick = (location: LocationSelection) => {
    setSelectedMapLocation(location);
    setPickingLocation(false);
  };

  const handleRequestMapPick = () => {
    setSelectedMapLocation(null);
    setPickingLocation(true);
  };

  const handleClearMapSelection = () => {
    setSelectedMapLocation(null);
  };

  return (
    <main className="flex min-h-screen bg-[#f5f4ef]">
      <Sidebar />

      <div className="relative flex min-h-screen flex-1">
        <MapCanvas
          memories={memories}
          pickingLocation={pickingLocation}
          onMapLocationPick={handleMapLocationPick}
          onLocationSelect={setSelectedLocationGroup}
        />

        {pickingLocation && (
          <div className="pointer-events-none absolute bottom-8 left-1/2 z-20 -translate-x-1/2 rounded-md bg-[#59634e] px-5 py-3 text-sm text-white shadow">
            Click on the map to choose a location
          </div>
        )}

        {selectedLocationGroup && !showCreateEntry && (
          <div className="absolute bottom-8 left-8 z-20 max-h-[55vh] w-80 overflow-y-auto rounded-md border border-[#e8e5df] bg-[#faf9f6] p-5 shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#99978f]">
                  Memories at
                </p>
                <h3 className="mt-1 font-serif text-lg text-[#343832]">
                  {selectedLocationGroup.name}
                </h3>
                <p className="mt-1 text-xs text-[#99978f]">
                  {selectedLocationGroup.memories.length}{" "}
                  {selectedLocationGroup.memories.length === 1
                    ? "memory"
                    : "memories"}
                </p>
              </div>

              <button
                onClick={() => setSelectedLocationGroup(null)}
                className="text-xl text-[#99978f] hover:text-[#343832]"
                aria-label="Close location memories"
              >
                ×
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {selectedLocationGroup.memories.map((memory) => (
                <button
                  key={memory.id}
                  onClick={() => setSelectedMemory(memory)}
                  className="block w-full border-t border-[#e8e5df] pt-3 text-left"
                >
                  <p className="text-xs text-[#99978f]">
                    {new Date(memory.createdAt).toLocaleDateString()}
                  </p>
                  <p className="mt-1 text-sm text-[#343832] hover:text-[#78866b]">
                    {memory.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <DetailPanel
        memories={memories}
        onCreate={() => {
          setEditingMemory(null);
          setSelectedMemory(null);
          setSelectedLocationGroup(null);
          setSelectedMapLocation(null);
          setPickingLocation(false);
          setShowCreateEntry(true);
        }}
        onSelect={setSelectedMemory}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {showCreateEntry && (
        <CreateEntry
          key={editingMemory?.id ?? "new-entry"}
          initialMemory={editingMemory}
          selectedMapLocation={selectedMapLocation}
          pickingLocation={pickingLocation}
          onRequestMapPick={handleRequestMapPick}
          onClearMapSelection={handleClearMapSelection}
          onClose={closeEditor}
          onSave={handleSave}
        />
      )}

      {selectedMemory && !showCreateEntry && (
        <MemoryDetail
          memory={selectedMemory}
          onClose={() => setSelectedMemory(null)}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </main>
  );
}
