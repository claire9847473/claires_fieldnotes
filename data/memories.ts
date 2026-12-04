import { places } from "./places";

export type MemoryPhoto = {
    name: string;
    dataUrl: string;
};

export type Coordinates = [number, number];

export type Memory = {
    id: string;
    title: string;
    photos: MemoryPhoto[];
    notes: string;
    tags: string[];
    location: string;
    placeId: string | null;
    locationId: string | null;
    coordinates: Coordinates | null;
    createdAt: string;
};

const STORAGE_KEY = "fieldnotes-memories";

export function getMemories(): Memory[] {
    if (typeof window === "undefined") return [];

    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        ) as Partial<Memory>[];


        return saved.map((item) => {
            const legacyPlace = places.find(
                (place) => place.id === (item.locationId ?? item.placeId)
            );

            return {
                ...item,
                id: item.id ?? crypto.randomUUID(),
                title: item.title ?? "",
                photos: item.photos ?? [],
                notes: item.notes ?? "",
                tags: item.tags ?? [],
                location: item.location ?? legacyPlace?.name ?? "",
                placeId: item.placeId ?? legacyPlace?.id ?? null,
                locationId:
                    item.locationId ?? item.placeId ?? legacyPlace?.id ?? null,
                coordinates: item.coordinates ?? legacyPlace?.coordinates ?? null,
                createdAt: item.createdAt ?? new Date().toISOString(),
            };
        }) as Memory[];

    } catch (error) {
        console.error("Unable to read memories:", error);
        return [];
    }
}

export function saveMemory(memory: Memory) {
    const existing = getMemories();

    const updated = [
        memory,
        ...existing.filter((item) => item.id !== memory.id),
    ];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function deleteMemory(id: string) {
    const updated = getMemories().filter(
        (memory) => memory.id !== id
    );

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
