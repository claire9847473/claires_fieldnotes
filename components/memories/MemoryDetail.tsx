"use client";

import type { Memory } from "../../data/memories";

type MemoryDetailProps = {
    memory: Memory;
    onClose: () => void;
    onEdit: (memory: Memory) => void;
    onDelete: (id: string) => void;
};

export default function MemoryDetail({
    memory,
    onClose,
    onEdit,
    onDelete,
}: MemoryDetailProps) {
    const handleDelete = () => {
        const confirmed = window.confirm(
            `Delete "${memory.title}"? This action cannot be undone.`
        );

        if (confirmed) {
            onDelete(memory.id);
        }
    };

    return (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-[#f5f4ef]">
            <div className="mx-auto min-h-screen max-w-5xl px-6 py-8 md:px-12">
                {/* Top navigation */}
                <div className="flex items-center justify-between border-b border-[#e3e0d8] pb-5">
                    <button
                        onClick={onClose}
                        className="flex items-center gap-2 text-sm text-[#77776f] hover:text-[#343832]"
                    >
                        <span className="text-lg">←</span>
                        Back to archive
                    </button>

                    <p className="text-xs uppercase tracking-[0.2em] text-[#99978f]">
                        Fieldnotes
                    </p>

                    <div className="flex gap-4">
                        <button
                            onClick={() => onEdit(memory)}
                            className="text-sm text-[#59634e] hover:underline"
                        >
                            Edit
                        </button>

                        <button
                            onClick={handleDelete}
                            className="text-sm text-[#a16d62] hover:underline"
                        >
                            Delete
                        </button>
                    </div>
                </div>

                {/* Content */}
                <article className="mx-auto max-w-3xl py-14">
                    <p className="text-xs uppercase tracking-[0.18em] text-[#99978f]">
                        {new Date(memory.createdAt).toLocaleDateString(
                            undefined,
                            {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                            }
                        )}
                    </p>

                    <h1 className="mt-5 font-serif text-4xl leading-tight text-[#343832] md:text-5xl">
                        {memory.title}
                    </h1>

                    {memory.location && (
                        <p className="mt-5 flex items-center gap-2 text-sm text-[#89927e]">
                            <span>⌖</span>
                            {memory.location}
                        </p>
                    )}

                    {/* Photos */}
                    {memory.photos.length > 0 && (
                        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {memory.photos.map((photo, index) => (
                                <div
                                    key={`${memory.id}-${index}`}
                                    className={
                                        memory.photos.length === 1
                                            ? "sm:col-span-2"
                                            : ""
                                    }
                                >
                                    <img
                                        src={photo.dataUrl}
                                        alt={photo.name}
                                        className="max-h-[560px] w-full rounded-sm object-cover"
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Notes */}
                    {memory.notes && (
                        <div className="mt-12">
                            <p className="mb-4 text-xs uppercase tracking-[0.18em] text-[#99978f]">
                                Notes
                            </p>

                            <p className="whitespace-pre-wrap text-base leading-8 text-[#55584f]">
                                {memory.notes}
                            </p>
                        </div>
                    )}

                    {/* Tags */}
                    {memory.tags.length > 0 && (
                        <div className="mt-12 border-t border-[#e3e0d8] pt-6">
                            <p className="mb-4 text-xs uppercase tracking-[0.18em] text-[#99978f]">
                                Tags
                            </p>

                            <div className="flex flex-wrap gap-2">
                                {memory.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="rounded-full bg-[#e5e7dd] px-4 py-2 text-xs text-[#59634e]"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </article>

                <div className="border-t border-[#e3e0d8] py-6 text-center">
                    <p className="text-xs tracking-wide text-[#aaa79e]">
                        A memory in your personal atlas.
                    </p>
                </div>
            </div>
        </div>
    );
}