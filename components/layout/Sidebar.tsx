const navigation = [
    { label: "Explore", icon: "⌖", active: true },
    { label: "Trips", icon: "◷", active: false },
    { label: "Memories", icon: "▧", active: false },
    { label: "Places", icon: "⌑", active: false },
];

export default function Sidebar() {
    return (
        <aside className="flex h-screen w-64 flex-col border-r border-[#e8e5df] bg-[#faf9f6] px-6 py-8">
            {/* Brand */}
            <div className="mb-16">
                <h1 className="font-serif text-2xl tracking-[0.12em] text-[#343832]">
                    FIELDNOTES
                </h1>
                <p className="mt-2 text-xs tracking-[0.08em] text-[#99978f]">
                    An atlas of your life
                </p>
            </div>

            {/* Navigation */}
            <nav className="flex flex-col gap-2">
                <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.18em] text-[#aaa79e]">
                    Workspace
                </p>

                {navigation.map((item) => (
                    <a
                        key={item.label}
                        href="#"
                        className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${item.active
                                ? "bg-[#eaece4] text-[#59634e]"
                                : "text-[#77776f] hover:bg-[#f0eee9]"
                            }`}
                    >
                        <span className="w-5 text-center text-base">{item.icon}</span>
                        <span>{item.label}</span>
                    </a>
                ))}
            </nav>

            {/* Bottom note */}
            <div className="mt-auto border-t border-[#e8e5df] pt-5">
                <p className="text-xs leading-5 text-[#aaa79e]">
                    Collect places.
                    <br />
                    Keep moments.
                    <br />
                    Find connections.
                </p>
                <p className="mt-5 text-[10px] tracking-wide text-[#aaa79e]">
                    VERSION 0.1
                </p>
            </div>
        </aside>
    );
}