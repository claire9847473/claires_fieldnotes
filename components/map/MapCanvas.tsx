
export default function MapCanvas() {
    return (
        <section className="relative flex-1 overflow-hidden bg-[#eeede6]">
            {/* Map background placeholder */}
            <div className="absolute inset-0">
                <div className="absolute left-[15%] top-[20%] h-40 w-40 rounded-full bg-[#e3e2d8] blur-2xl" />
                <div className="absolute right-[15%] bottom-[15%] h-56 w-56 rounded-full bg-[#e2e4d9] blur-2xl" />

                <div className="absolute left-[30%] top-[35%] h-3 w-3 rounded-full bg-[#7c896d]" />
                <div className="absolute left-[30%] top-[35%] h-8 w-8 -translate-x-[10px] -translate-y-[10px] rounded-full border border-[#7c896d]/30" />

                <div className="absolute left-[65%] top-[60%] h-3 w-3 rounded-full bg-[#b47b65]" />
                <div className="absolute left-[65%] top-[60%] h-8 w-8 -translate-x-[10px] -translate-y-[10px] rounded-full border border-[#b47b65]/30" />
            </div>

            {/* Map heading */}
            <div className="absolute left-8 top-8">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#99978f]">
                    Personal atlas
                </p>
                <h2 className="mt-2 font-serif text-2xl text-[#343832]">
                    Explore your world
                </h2>
            </div>

            {/* Map controls placeholder */}
            <div className="absolute bottom-8 right-8 flex flex-col gap-2">
                <button className="h-10 w-10 rounded-full border border-[#dedbd2] bg-[#faf9f6] text-[#59634e]">
                    +
                </button>
                <button className="h-10 w-10 rounded-full border border-[#dedbd2] bg-[#faf9f6] text-[#59634e]">
                    −
                </button>
            </div>
        </section>
    );
}
