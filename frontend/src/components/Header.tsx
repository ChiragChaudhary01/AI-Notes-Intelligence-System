type HeaderProps = {
    onClear: () => void;
    canClear: boolean;
    onUploadClick: () => void;
};

function Header({ onClear, canClear, onUploadClick }: HeaderProps) {
    return (
        <header className="group fixed left-1/2 z-50 w-[calc(100%-2rem)] max-w-5xl -translate-x-1/2 overflow-hidden rounded-b-3xl border-b border-l border-r border-white/18 bg-[#17122f]/80 shadow-[0_12px_42px_rgba(0,0,0,0.40)] backdrop-blur-2xl transition-all duration-300 ease-out sm:w-[calc(100%-3rem)]">
            <div className="relative flex h-6 items-center justify-center bg-[#414B68] pt-2 transition-all duration-300 group-hover:h-0 group-hover:opacity-0">
                <span className="animate-bounce text-sm text-white/80">
                    <i className="fa-solid fa-angle-down"></i>
                </span>
            </div>

            <div className="flex max-h-0 items-center justify-between gap-3 px-4 py-0 opacity-0 transition-all duration-300 ease-out group-hover:max-h-28 group-hover:py-3 group-hover:opacity-100 sm:px-5">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="grid size-11 place-items-center rounded-2xl border border-white/20 bg-blue-300/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                        <div className="size-5 rounded-full border border-blue-100/70 bg-blue-300/80 shadow-[0_0_14px_rgba(104,170,255,0.38)]" />
                    </div>

                    <div className="min-w-0">
                        <h1 className="truncate text-lg font-semibold sm:text-xl">
                            NoteMind AI
                        </h1>
                        <p className="truncate text-xs text-sky-100/65 sm:text-sm">
                            Ask questions from your uploaded learning PDFs
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <button
                        type="button"
                        onClick={onUploadClick}
                        className="rounded-full border border-blue-100/25 bg-blue-100/10 px-3 py-2 text-xs font-semibold text-blue-50 transition hover:border-blue-100/40 hover:bg-blue-100/20 sm:px-4 sm:text-sm"
                    >
                        Upload PDF
                    </button>

                    <button
                        type="button"
                        onClick={onClear}
                        disabled={!canClear}
                        className="rounded-full border border-rose-100/20 bg-rose-100/10 px-3 py-2 text-xs font-semibold text-rose-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition hover:border-rose-100/35 hover:bg-rose-100/16 disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/4 disabled:text-white/45 disabled:opacity-100 sm:px-4 sm:text-sm"
                    >
                        Clear
                    </button>
                </div>
            </div>
        </header>
    );
}

export default Header;