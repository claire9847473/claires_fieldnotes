
"use client";

import type { Memory } from "../../data/memories";

type DetailPanelProps = {
    memories: Memory[];
    onCreate: () => void;
    onSelect: (memory: Memory) => void;
    onEdit: (memory: Memory) => void;
    onDelete: (id: string) => void;
};

export default function DetailPanel({
    memories,
    onCreate,
    onSelect,
    onEdit,
    onDelete,
}: DetailPanelProps) {
    return (
        <aside className="flex h-screen w-80 shrink-0 flex-col border-l border-[#e8e5df] bg-[#faf9f6]">
            <div className="p-6">
                <p className="text-xs uppercase tracking-[0.18em] text-[#aaa79e]">
                    Your archive
                </p>

                <h2 className="mt-6 font-serif text-2xl text-[#343832]">
                    Welcome back.
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#88877f]">
                    Your places, memories and discoveries will gather here.
                </p>

                <button
                    onClick={onCreate}
                    className="mt-6 w-full rounded bg-[#59634e] px-4 py-3 text-sm text-white transition hover:bg-[#46513d]"
                >
                    + New Memory
                </button>

                <div className="mt-8 flex items-center justify-between border-t border-[#e8e5df] pt-5">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#aaa79e]">
                        Recent activity
                    </p>

                    <span className="text-xs text-[#aaa79e]">
                        {memories.length} {memories.length === 1 ? "entry" : "entries"}
                    </span>
                </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
                {memories.length === 0 ? (
                    <p className="mt-2 text-sm leading-6 text-[#99978f]">
                        No memories yet. Start collecting your discoveries.
                    </p>
                ) : (
                    <div className="space-y-5">
                        {memories.map((memory) => (
                            <article
                                key={memory.id}
                                className="border-b border-[#e8e5df] pb-5"
                            >
                                <button
                                    onClick={() => onSelect(memory)}
                                    className="block w-full text-left"
                                >
                                    <p className="text-[10px] uppercase tracking-wide text-[#aaa79e]">
                                        {new Date(memory.createdAt).toLocaleDateString()}
                                    </p>

                                    <h3 className="mt-2 font-serif text-lg leading-snug text-[#343832] hover:text-[#78866b]">
                                        {memory.title}
                                    </h3>

                                    {memory.location && (
                                        <p className="mt-1 text-xs text-[#89927e]">
                                            {memory.location}
                                        </p>
                                    )}

                                    {memory.photos?.length > 0 && (
                                        <img
                                            src={memory.photos[0].dataUrl}
                                            alt={memory.photos[0].name}
                                            className="mt-3 h-32 w-full rounded-sm object-cover"
                                        />
                                    )}

                                    {memory.notes && (
                                        <p className="mt-3 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-[#77776f]">
                                            {memory.notes}
                                        </p>
                                    )}
                                </button>

                                {memory.tags?.length > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-1.5">
                                        {memory.tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="rounded-full bg-[#e5e7dd] px-2.5 py-1 text-[10px] text-[#59634e]"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className="mt-3 flex gap-4">
                                    <button
                                        onClick={() => onEdit(memory)}
                                        className="text-xs text-[#59634e] hover:underline"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => {
                                            if (
                                                window.confirm(
                                                    `Delete "${memory.title}"? This action cannot be undone.`
                                                )
                                            ) {
                                                onDelete(memory.id);
                                            }
                                        }}
                                        className="text-xs text-[#a16d62] hover:underline"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </aside>
    );
}
