export default function DetailPanel() {
    return (
        <aside className="w-80 border-l border-[#e8e5df] bg-[#faf9f6] p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-[#aaa79e]">
                Your archive
            </p>

            <h2 className="mt-6 font-serif text-2xl text-[#343832]">
                Welcome back.
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#88877f]">
                Your places, memories and discoveries will gather here.
            </p>

            <div className="mt-10 border-t border-[#e8e5df] pt-5">
                <p className="text-xs text-[#aaa79e]">RECENT ACTIVITY</p>
                <p className="mt-4 text-sm text-[#99978f]">
                    No memories yet.
                </p>
            </div>
        </aside>
    );
}