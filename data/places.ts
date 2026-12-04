
export type Place = {
    id: string;
    name: string;
    coordinates: [number, number];
    category: string;
    description?: string;
};

export const places: Place[] = [
    {
        id: "suzhou-moca",
        name: "苏州当代美术馆 · Suzhou MoCA",
        coordinates: [120.70897, 31.31703],
        category: "Museum",
        description: "A contemporary art museum in Suzhou, China.",
    },
    {
        id: "museum-of-art-pudong",
        name: "浦东美术馆 · Museum of Art Pudong",
        coordinates: [121.491841, 31.240208],
        category: "Museum",
        description: "A contemporary art museum in Shanghai, China.",
    },
];