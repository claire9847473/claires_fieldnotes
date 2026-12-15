
"use client";

import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import { setWorkerUrl } from "maplibre-gl";
import type { Memory, Coordinates } from "../../data/memories";
import type {
    Feature as GeoJSONFeature,
    FeatureCollection as GeoJSONFeatureCollection,
    Geometry,
} from "geojson";

setWorkerUrl(
    new URL(
        "maplibre-gl/dist/maplibre-gl-worker.mjs",
        import.meta.url
    ).toString()
);

type MapLevel = "world" | "china" | "province" | "city";

type GeoFeature = GeoJSONFeature<Geometry, Record<string, any>>;

type FeatureCollection = GeoJSONFeatureCollection<
    Geometry,
    Record<string, any>
>;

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

type MapCanvasProps = {
    memories: Memory[];
    pickingLocation: boolean;
    onMapLocationPick: (location: LocationSelection) => void;
    onLocationSelect: (group: LocationGroup) => void;
};

function collectCoordinates(
    value: unknown,
    points: [number, number][]
) {
    if (!Array.isArray(value)) return;

    if (
        value.length >= 2 &&
        typeof value[0] === "number" &&
        typeof value[1] === "number"
    ) {
        points.push([value[0], value[1]]);
        return;
    }

    value.forEach((item) => collectCoordinates(item, points));
}

function getBounds(
    feature: GeoFeature
): maplibregl.LngLatBounds | null {
    const points: [number, number][] = [];

    const geometry = feature.geometry;

    if (!geometry || !("coordinates" in geometry)) {
        return null;
    }

    collectCoordinates(geometry.coordinates, points);

    if (points.length === 0) return null;

    const bounds = new maplibregl.LngLatBounds();

    points.forEach((point) => bounds.extend(point));

    return bounds;
}

function getChinaLabelName(properties: Record<string, any>) {
    return [
        properties.name,
        properties["name:en"],
        properties.name_en,
        properties["name:zh"],
        properties.name_zh,
    ]
        .filter(Boolean)
        .map((value) => String(value).toLowerCase());
}

function isChinaCountryLabel(properties: Record<string, any>) {
    const names = getChinaLabelName(properties);

    const isCountry =
        properties.class === "country" ||
        properties.class === "nation" ||
        properties.place === "country";

    const isChina =
        names.some(
            (name) =>
                name === "china" ||
                name === "中国" ||
                name === "people's republic of china"
        ) ||
        String(properties.iso_a2 ?? "").toUpperCase() === "CN" ||
        String(properties.iso_3166_1 ?? "").toUpperCase() === "CN";

    return isCountry && isChina;
}

function getLocationGroups(memories: Memory[]): LocationGroup[] {
    const groups = new Map<string, LocationGroup>();

    memories.forEach((memory) => {
        if (
            !memory.coordinates ||
            memory.coordinates.length !== 2 ||
            !Number.isFinite(memory.coordinates[0]) ||
            !Number.isFinite(memory.coordinates[1])
        ) {
            return;
        }

        const [lng, lat] = memory.coordinates;

        const key =
            memory.locationId ||
            `${lng.toFixed(5)},${lat.toFixed(5)}`;

        const existing = groups.get(key);

        if (existing) {
            existing.memories.push(memory);
        } else {
            groups.set(key, {
                key,
                name: memory.location || "Unnamed location",
                coordinates: memory.coordinates,
                memories: [memory],
            });
        }
    });

    return Array.from(groups.values());
}

export default function MapCanvas({
    memories,
    pickingLocation,
    onMapLocationPick,
    onLocationSelect,
}: MapCanvasProps) {
    const mapContainer = useRef<HTMLDivElement>(null);
    const mapRef = useRef<maplibregl.Map | null>(null);

    const levelRef = useRef<MapLevel>("world");
    const provinceDataRef = useRef<FeatureCollection | null>(null);
    const cityDataRef = useRef<FeatureCollection | null>(null);
    const markersRef = useRef<maplibregl.Marker[]>([]);

    const memoriesRef = useRef(memories);
    const pickingRef = useRef(pickingLocation);
    const onMapLocationPickRef = useRef(onMapLocationPick);
    const onLocationSelectRef = useRef(onLocationSelect);

    const [level, setLevel] = useState<MapLevel>("world");
    const [provinceName, setProvinceName] = useState("");
    const [cityName, setCityName] = useState("");

    memoriesRef.current = memories;
    pickingRef.current = pickingLocation;
    onMapLocationPickRef.current = onMapLocationPick;
    onLocationSelectRef.current = onLocationSelect;

    useEffect(() => {
        if (!mapContainer.current) return;

        const map = new maplibregl.Map({
            container: mapContainer.current,
            style: "https://tiles.openfreemap.org/styles/liberty",
            center: [105, 35],
            zoom: 2,
            minZoom: 1,
        });

        mapRef.current = map;

        const setMapLevel = (nextLevel: MapLevel) => {
            levelRef.current = nextLevel;
            setLevel(nextLevel);

            const provinceLayers = [
                "province-fill",
                "province-borders",
                "province-labels",
            ];

            const cityLayers = [
                "city-fill",
                "city-borders",
                "city-labels",
            ];

            const provinceVisibility =
                nextLevel === "world" ? "none" : "visible";

            const cityVisibility =
                nextLevel === "province" || nextLevel === "city"
                    ? "visible"
                    : "none";

            provinceLayers.forEach((id) => {
                if (map.getLayer(id)) {
                    map.setLayoutProperty(
                        id,
                        "visibility",
                        provinceVisibility
                    );
                }
            });

            cityLayers.forEach((id) => {
                if (map.getLayer(id)) {
                    map.setLayoutProperty(
                        id,
                        "visibility",
                        cityVisibility
                    );
                }
            });

            if (map.getLayer("china-label")) {
                map.setLayoutProperty(
                    "china-label",
                    "visibility",
                    nextLevel === "china" ? "visible" : "none"
                );
            }
        };

        const clearMarkers = () => {
            markersRef.current.forEach((marker) => marker.remove());
            markersRef.current = [];
        };

        const showMarkersInBounds = (
            bounds: maplibregl.LngLatBounds
        ) => {
            clearMarkers();

            const groups = getLocationGroups(memoriesRef.current);

            groups.forEach((group) => {
                if (!bounds.contains(group.coordinates)) return;

                const marker = new maplibregl.Marker({
                    color: "#7c896d",
                })
                    .setLngLat(group.coordinates)
                    .addTo(map);

                const markerElement = marker.getElement();
                markerElement.style.cursor = "pointer";

                const label = document.createElement("div");
                label.textContent = group.name;

                Object.assign(label.style, {
                    display: "none",
                    position: "absolute",
                    bottom: "42px",
                    background: "#E5E7DD",
                    left: "50%",
                    transform: "translateX(-50%)",
                    whiteSpace: "nowrap",
                    color: "#343832",
                    padding: "9px 14px",
                    border: "none",
                    borderRadius: "4px",
                    boxShadow: "none",
                    fontFamily: '"Helvetica Neue", Arial, sans-serif',
                    fontSize: "13px",
                    fontWeight: "400",
                    letterSpacing: "0.01em",
                    pointerEvents: "none",
                });

                markerElement.appendChild(label);

                markerElement.addEventListener("click", (event) => {
                    event.stopPropagation();

                    onLocationSelectRef.current(group);

                    label.style.display =
                        label.style.display === "block" ? "none" : "block";
                });

                markersRef.current.push(marker);
            });
        };

        const showChina = () => {
            const provinceData = provinceDataRef.current;
            if (!provinceData) return;

            const points: [number, number][] = [];

            provinceData.features.forEach((feature) => {
                if (
                    feature.geometry &&
                    "coordinates" in feature.geometry
                ) {
                    collectCoordinates(
                        feature.geometry.coordinates,
                        points
                    );
                }
            });

            if (points.length === 0) return;

            const bounds = new maplibregl.LngLatBounds();

            points.forEach((point) => bounds.extend(point));

            clearMarkers();

            setProvinceName("");
            setCityName("");
            setMapLevel("china");

            map.fitBounds(bounds, {
                padding: 25,
                maxZoom: 7.5,
                offset: [0, 35],
                duration: 1600,
            });
        };

        const showProvince = (feature: GeoFeature) => {
            const bounds = getBounds(feature);
            if (!bounds) return;

            const provinceCode = String(
                feature.properties?.adcode ?? ""
            ).slice(0, 2);

            const cityData = cityDataRef.current;
            if (!cityData) return;

            const provinceCities = cityData.features.filter((city) =>
                String(city.properties?.adcode ?? "").startsWith(
                    provinceCode
                )
            );

            const citySource = map.getSource(
                "cities"
            ) as maplibregl.GeoJSONSource | undefined;

            if (!citySource) return;

            citySource.setData({
                type: "FeatureCollection",
                features: provinceCities,
            });

            clearMarkers();

            setProvinceName(
                String(feature.properties?.name ?? "")
            );
            setCityName("");
            setMapLevel("province");

            map.fitBounds(bounds, {
                padding: 65,
                maxZoom: 7.5,
                duration: 1000,
            });
        };

        const showCity = (feature: GeoFeature) => {
            const bounds = getBounds(feature);
            if (!bounds) return;

            setCityName(String(feature.properties?.name ?? ""));
            setMapLevel("city");

            showMarkersInBounds(bounds);

            map.fitBounds(bounds, {
                padding: 45,
                maxZoom: 12,
                duration: 1200,
            });

            map.once("moveend", () => {
                if (map.getZoom() < 9) {
                    map.easeTo({
                        zoom: 9,
                        duration: 500,
                    });
                }
            });
        };

        map.on("load", async () => {
            try {
                const basePath =
                    process.env.NODE_ENV === "production"
                        ? "/claires_fieldnotes"
                        : "";

                const [
                    provinceResponse,
                    cityResponse,
                ] = await Promise.all([
                    fetch(`${basePath}/data/china-provinces.geojson`),
                    fetch(`${basePath}/data/china-cities.geojson`),
                ]);

                if (!provinceResponse.ok || !cityResponse.ok) {
                    throw new Error("Failed to load map data.");
                }

                const provinceData =
                    (await provinceResponse.json()) as FeatureCollection;

                const cityData =
                    (await cityResponse.json()) as FeatureCollection;

                provinceDataRef.current = provinceData;
                cityDataRef.current = cityData;

                map.addSource("provinces", {
                    type: "geojson",
                    data: provinceData,
                });

                map.addLayer({
                    id: "province-fill",
                    type: "fill",
                    source: "provinces",
                    layout: { visibility: "none" },
                    paint: {
                        "fill-color": "#dce1d4",
                        "fill-opacity": 0.16,
                    },
                });

                map.addLayer({
                    id: "province-borders",
                    type: "line",
                    source: "provinces",
                    layout: { visibility: "none" },
                    paint: {
                        "line-color": "#89927e",
                        "line-width": 1.2,
                    },
                });

                map.addLayer({
                    id: "province-labels",
                    type: "symbol",
                    source: "provinces",
                    layout: {
                        visibility: "none",
                        "text-field": ["get", "name"],
                        "text-size": [
                            "interpolate",
                            ["linear"],
                            ["zoom"],
                            3, 10,
                            6, 13,
                            9, 15,
                        ],
                        "text-allow-overlap": false,
                    },
                    paint: {
                        "text-color": "#59634e",
                        "text-halo-color": "#faf9f6",
                        "text-halo-width": 1.5,
                    },
                });

                map.addSource("china-label", {
                    type: "geojson",
                    data: {
                        type: "FeatureCollection",
                        features: [
                            {
                                type: "Feature",
                                properties: { name: "中国" },
                                geometry: {
                                    type: "Point",
                                    coordinates: [104.2, 35.8],
                                },
                            },
                        ],
                    },
                });

                map.addLayer({
                    id: "china-label",
                    type: "symbol",
                    source: "china-label",
                    minzoom: 4.2,
                    maxzoom: 9,
                    layout: {
                        "text-field": ["get", "name"],
                        "text-size": [
                            "interpolate",
                            ["linear"],
                            ["zoom"],
                            4.2, 13,
                            5.0, 16,
                            5.8, 19,
                            6.6, 21,
                            8.0, 23,
                        ],
                        "text-allow-overlap": true,
                        "text-ignore-placement": true,
                    },
                    paint: {
                        "text-color": "#89927e",
                        "text-halo-color": "#eeede6",
                        "text-halo-width": 2,
                    },
                });

                map.addSource("cities", {
                    type: "geojson",
                    data: {
                        type: "FeatureCollection",
                        features: [],
                    },
                });

                map.addLayer({
                    id: "city-fill",
                    type: "fill",
                    source: "cities",
                    layout: { visibility: "none" },
                    paint: {
                        "fill-color": "#cbd5c0",
                        "fill-opacity": 0.3,
                    },
                });

                map.addLayer({
                    id: "city-borders",
                    type: "line",
                    source: "cities",
                    layout: { visibility: "none" },
                    paint: {
                        "line-color": "#78866b",
                        "line-width": 1.2,
                    },
                });

                map.addLayer({
                    id: "city-labels",
                    type: "symbol",
                    source: "cities",
                    layout: {
                        visibility: "none",
                        "text-field": ["get", "name"],
                        "text-size": [
                            "interpolate",
                            ["linear"],
                            ["zoom"],
                            5, 10,
                            8, 12,
                            11, 14,
                        ],
                        "text-allow-overlap": false,
                    },
                    paint: {
                        "text-color": "#46523d",
                        "text-halo-color": "#faf9f6",
                        "text-halo-width": 1.5,
                    },
                });

                // Map click: location picking takes priority.
                map.on("click", (event) => {
                    if (pickingRef.current) {
                        const coordinates: Coordinates = [
                            event.lngLat.lng,
                            event.lngLat.lat,
                        ];

                        onMapLocationPickRef.current({
                            name: `Pinned location (${coordinates[1].toFixed(4)}, ${coordinates[0].toFixed(4)})`,
                            coordinates,
                            locationId: null,
                        });

                        return;
                    }

                    const currentLevel = levelRef.current;

                    if (currentLevel === "world") {
                        const renderedFeatures =
                            map.queryRenderedFeatures(event.point);

                        const chinaLabel = renderedFeatures.find(
                            (feature) =>
                                feature.properties &&
                                isChinaCountryLabel(feature.properties)
                        );

                        if (chinaLabel) showChina();

                        return;
                    }

                    const clickableLayers: string[] = [];

                    if (
                        currentLevel === "province" ||
                        currentLevel === "city"
                    ) {
                        clickableLayers.push("city-fill");
                    }

                    clickableLayers.push("province-fill");

                    const features = map.queryRenderedFeatures(
                        event.point,
                        { layers: clickableLayers }
                    );

                    const cityFeature = features.find(
                        (feature) => feature.layer.id === "city-fill"
                    );

                    if (cityFeature && currentLevel !== "china") {
                        showCity(cityFeature as unknown as GeoFeature);
                        return;
                    }

                    const provinceFeature = features.find(
                        (feature) => feature.layer.id === "province-fill"
                    );

                    if (provinceFeature) {
                        showProvince(
                            provinceFeature as unknown as GeoFeature
                        );
                    }
                });

                map.on("mousemove", (event) => {
                    if (pickingRef.current) {
                        map.getCanvas().style.cursor = "crosshair";
                        return;
                    }

                    const currentLevel = levelRef.current;

                    if (currentLevel === "world") {
                        const features = map.queryRenderedFeatures(
                            event.point
                        );

                        const overChina = features.some(
                            (feature) =>
                                feature.properties &&
                                isChinaCountryLabel(feature.properties)
                        );

                        map.getCanvas().style.cursor = overChina
                            ? "pointer"
                            : "";

                        return;
                    }

                    const layers =
                        currentLevel === "china"
                            ? ["province-fill"]
                            : ["city-fill", "province-fill"];

                    const features = map.queryRenderedFeatures(
                        event.point,
                        { layers }
                    );

                    map.getCanvas().style.cursor =
                        features.length > 0 ? "pointer" : "";
                });
            } catch (error) {
                console.error("Map data loading failed:", error);
            }
        });

        map.addControl(
            new maplibregl.NavigationControl(),
            "bottom-right"
        );

        return () => {
            clearMarkers();
            map.remove();
            mapRef.current = null;
        };
    }, []);

    // Refresh markers when saved memories change.
    useEffect(() => {
        const map = mapRef.current;

        if (!map || !map.isStyleLoaded()) return;

        if (levelRef.current !== "city" || !cityDataRef.current) {
            return;
        }

        const city = cityDataRef.current.features.find(
            (feature) => feature.properties?.name === cityName
        );

        if (!city) return;

        const bounds = getBounds(city as GeoFeature);
        if (!bounds) return;

        markersRef.current.forEach((marker) => marker.remove());
        markersRef.current = [];

        getLocationGroups(memories).forEach((group) => {
            if (!bounds.contains(group.coordinates)) return;

            const marker = new maplibregl.Marker({
                color: "#7c896d",
            })
                .setLngLat(group.coordinates)
                .addTo(map);

            const markerElement = marker.getElement();
            markerElement.style.cursor = "pointer";

            const label = document.createElement("div");
            label.textContent = group.name;

            Object.assign(label.style, {
                display: "none",
                position: "absolute",
                bottom: "42px",
                left: "50%",
                transform: "translateX(-50%)",
                whiteSpace: "nowrap",
                background: "#E5E7DD",
                color: "#343832",
                padding: "9px 14px",
                borderRadius: "4px",
                fontFamily: '"Helvetica Neue", Arial, sans-serif',
                fontSize: "13px",
                pointerEvents: "none",
            });

            markerElement.appendChild(label);

            markerElement.addEventListener("click", (event) => {
                event.stopPropagation();

                onLocationSelectRef.current(group);

                label.style.display =
                    label.style.display === "block" ? "none" : "block";
            });

            markersRef.current.push(marker);
        });
    }, [memories, cityName]);

    return (
        <section className="relative flex-1 overflow-hidden bg-[#eeede6]">
            <div
                ref={mapContainer}
                className="absolute inset-0 h-full w-full"
            />

            <div className="pointer-events-none absolute left-8 top-8 z-10">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#77776f]">
                    Personal atlas
                </p>

                <h2 className="mt-2 font-serif text-2xl text-[#343832]">
                    Explore your world
                </h2>

                {level !== "world" && (
                    <p className="mt-3 text-xs tracking-wide text-[#77776f]">
                        China
                        {provinceName && ` / ${provinceName}`}
                        {cityName && ` / ${cityName}`}
                    </p>
                )}

                {pickingLocation && (
                    <p className="mt-4 rounded bg-[#59634e] px-4 py-2 text-xs text-white">
                        Click anywhere on the map to choose a location
                    </p>
                )}
            </div>
        </section>
    );
}
