
"use client";

import { useEffect, useState } from "react";
import type { Place } from "../../data/places";
import { places } from "../../data/places";
import type {
    Memory,
    MemoryPhoto,
    Coordinates,
} from "../../data/memories";

type LocationSelection = {
    name: string;
    coordinates: Coordinates;
    locationId: string | null;
};

type CreateEntryProps = {
    initialMemory?: Memory | null;
    selectedMapLocation?: LocationSelection | null;
    pickingLocation: boolean;
    onRequestMapPick: () => void;
    onClearMapSelection: () => void;
    onClose: () => void;
    onSave: (memory: Memory) => void;
};

function fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

export default function CreateEntry({
    initialMemory,
    selectedMapLocation,
    pickingLocation,
    onRequestMapPick,
    onClearMapSelection,
    onClose,
    onSave,
}: CreateEntryProps) {
    const [title, setTitle] = useState(initialMemory?.title ?? "");
    const [notes, setNotes] = useState(initialMemory?.notes ?? "");
    const [photos, setPhotos] = useState<MemoryPhoto[]>(
        initialMemory?.photos ?? []
    );
    const [tags, setTags] = useState<string[]>(
        initialMemory?.tags ?? []
    );
    const [tagInput, setTagInput] = useState("");

    const [location, setLocation] = useState(
        initialMemory?.location ?? ""
    );
    const [coordinates, setCoordinates] = useState<Coordinates | null>(
        initialMemory?.coordinates ?? null
    );
    const [locationId, setLocationId] = useState<string | null>(
        initialMemory?.locationId ?? initialMemory?.placeId ?? null
    );

    const [locationQuery, setLocationQuery] = useState("");
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!selectedMapLocation) return;

        setLocation(selectedMapLocation.name);
        setCoordinates(selectedMapLocation.coordinates);
        setLocationId(selectedMapLocation.locationId);
        setLocationQuery("");
        setShowSuggestions(false);
    }, [selectedMapLocation]);

    const suggestions = places.filter((place) =>
        place.name.toLowerCase().includes(
            locationQuery.trim().toLowerCase()
        )
    );

    const handlePhotoChange = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const files = Array.from(event.target.files ?? []);
        if (!files.length) return;

        try {
            const newPhotos = await Promise.all(
                files.map(async (file) => ({
                    name: file.name,
                    dataUrl: await fileToDataUrl(file),
                }))
            );

            setPhotos((previous) => [...previous, ...newPhotos]);
        } catch {
            alert("Unable to read one or more photos.");
        }

        event.target.value = "";
    };

    const addTag = () => {
        const tag = tagInput.trim();

        if (tag && !tags.includes(tag)) {
            setTags((previous) => [...previous, tag]);
        }

        setTagInput("");
    };

    const selectPlace = (place: Place) => {
        onClearMapSelection();
        setLocation(place.name);
        setCoordinates(place.coordinates);
        setLocationId(place.id);
        setLocationQuery("");
        setShowSuggestions(false);
    };

    const handleLocationChange = (value: string) => {
        onClearMapSelection();
        setLocation(value);
        setLocationQuery(value);
        setCoordinates(null);
        setLocationId(null);
        setShowSuggestions(true);
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        if (!title.trim()) {
            alert("Please add a title.");
            return;
        }

        if (!photos.length && !notes.trim()) {
            alert("Please add at least one photo or some notes.");
            return;
        }

        setSaving(true);

        const memory: Memory = {
            id: initialMemory?.id ?? crypto.randomUUID(),
            title: title.trim(),
            photos,
            notes: notes.trim(),
            tags,
            location: location.trim(),
            placeId: locationId,
            locationId,
            coordinates,
            createdAt: initialMemory?.createdAt ?? new Date().toISOString(),
        };

        try {
            onSave(memory);
        } catch (error) {
            console.error(error);
            alert("Unable to save this entry.");
            setSaving(false);
        }
    };

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${pickingLocation
                    ? "pointer-events-none bg-transparent"
                    : "bg-black/30"
                }`}
        >
            <div className="pointer-events-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg bg-[#faf9f6] p-7 shadow-xl">
                <div className="mb-7 flex items-center justify-between">
                    <h2 className="font-serif text-2xl text-[#343832]">
                        {initialMemory ? "Edit entry" : "Create a new entry"}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        className="text-2xl text-[#99978f] hover:text-[#343832]"
                    >
                        ×
                    </button>
                </div>

                {pickingLocation && (
                    <div className="mb-5 rounded bg-[#e5e7dd] px-4 py-3 text-sm text-[#59634e]">
                        Click anywhere outside this panel on the map to choose a location.
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="mb-2 block text-sm text-[#55584f]">
                            Title
                        </label>
                        <input
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            placeholder="Give this entry a title..."
                            className="w-full border-b border-[#d9d6ce] bg-transparent py-3 text-sm outline-none focus:border-[#7c896d]"
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm text-[#55584f]">
                            Photos
                        </label>

                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#c9c8bd] px-5 py-7 text-center hover:bg-[#f1f0e9]">
                            <span className="text-sm text-[#59634e]">
                                Add photos
                            </span>
                            <span className="mt-1 text-xs text-[#99978f]">
                                Upload one or multiple photos
                            </span>
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handlePhotoChange}
                                className="hidden"
                            />
                        </label>

                        {photos.length > 0 && (
                            <div className="mt-3 grid grid-cols-3 gap-2">
                                {photos.map((photo, index) => (
                                    <div
                                        key={`${photo.name}-${index}`}
                                        className="relative"
                                    >
                                        <img
                                            src={photo.dataUrl}
                                            alt={photo.name}
                                            className="h-24 w-full rounded object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setPhotos((previous) =>
                                                    previous.filter(
                                                        (_, i) => i !== index
                                                    )
                                                )
                                            }
                                            className="absolute right-1 top-1 rounded-full bg-black/60 px-2 text-white"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm text-[#55584f]">
                            Notes
                        </label>
                        <textarea
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                            placeholder="Write down your thoughts, observations or anything you want to remember..."
                            rows={5}
                            className="w-full resize-y rounded-md border border-[#e2dfd7] bg-transparent p-3 text-sm leading-6 outline-none focus:border-[#7c896d]"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm text-[#55584f]">
                            Tags
                        </label>

                        <div className="flex gap-2">
                            <input
                                value={tagInput}
                                onChange={(event) => setTagInput(event.target.value)}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                        event.preventDefault();
                                        addTag();
                                    }
                                }}
                                placeholder="Add a tag..."
                                className="min-w-0 flex-1 border-b border-[#d9d6ce] bg-transparent py-2 text-sm outline-none focus:border-[#7c896d]"
                            />
                            <button
                                type="button"
                                onClick={addTag}
                                className="text-sm text-[#59634e]"
                            >
                                + Add tag
                            </button>
                        </div>

                        {tags.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                                {tags.map((tag) => (
                                    <button
                                        type="button"
                                        key={tag}
                                        onClick={() =>
                                            setTags((previous) =>
                                                previous.filter((item) => item !== tag)
                                            )
                                        }
                                        className="rounded-full bg-[#e5e7dd] px-3 py-1 text-xs text-[#59634e]"
                                    >
                                        {tag} ×
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="mb-1 block text-sm text-[#55584f]">
                            Location
                        </label>
                        <p className="mb-2 text-xs text-[#99978f]">
                            Optional · 可以后续关联地点
                        </p>

                        <input
                            value={locationQuery || location}
                            onChange={(event) =>
                                handleLocationChange(event.target.value)
                            }
                            onFocus={() => setShowSuggestions(true)}
                            placeholder="Search a place..."
                            className="w-full border-b border-[#d9d6ce] bg-transparent py-3 text-sm outline-none focus:border-[#7c896d]"
                        />

                        {showSuggestions && locationQuery.trim() && (
                            <div className="mt-2 overflow-hidden rounded border border-[#e2dfd7] bg-white">
                                {suggestions.length > 0 ? (
                                    suggestions.map((place) => (
                                        <button
                                            key={place.id}
                                            type="button"
                                            onClick={() => selectPlace(place)}
                                            className="block w-full px-4 py-3 text-left text-sm text-[#55584f] hover:bg-[#f1f0e9]"
                                        >
                                            {place.name}
                                        </button>
                                    ))
                                ) : (
                                    <p className="px-4 py-3 text-xs text-[#99978f]">
                                        No saved places found. You can choose a point on the map.
                                    </p>
                                )}
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={onRequestMapPick}
                            className="mt-3 text-sm text-[#59634e] hover:underline"
                        >
                            ⌖ Choose on map
                        </button>

                        {coordinates && (
                            <p className="mt-2 text-xs text-[#99978f]">
                                Coordinates: {coordinates[1].toFixed(5)}, {coordinates[0].toFixed(5)}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 border-t border-[#e8e5df] pt-5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm text-[#77776f]"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded bg-[#59634e] px-5 py-2.5 text-sm text-white hover:bg-[#46513d] disabled:opacity-50"
                        >
                            {initialMemory ? "Save Changes" : "Save Entry"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
