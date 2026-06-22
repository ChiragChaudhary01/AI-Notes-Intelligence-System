type WelcomeScreenProps = {
    prompts: string[];
    onPromptClick: (prompt: string) => void;
};

function WelcomeScreen({ prompts, onPromptClick }: WelcomeScreenProps) {
    return (
        <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center py-1 text-center sm:pt-24">
            <div className="assistant-glow mb-7" aria-hidden="true">
                <div className="assistant-glow__core" />
                <div className="assistant-glow__ring" />
                <div className="assistant-glow__wave assistant-glow__wave--one" />
                <div className="assistant-glow__wave assistant-glow__wave--two" />
            </div>

            <div className="mb-5 inline-flex rounded-full border border-white/20 bg-white/[0.07] px-4 py-2 text-sm text-blue-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl">
                RAG-Based Learning Assistant
            </div>

            <h2 className="mb-3 text-4xl font-semibold leading-tight text-white sm:text-5xl">
                Chat with your study PDFs.
            </h2>

            <p className="mx-auto mb-7 max-w-2xl text-base text-blue-50/68 sm:text-lg">
                Upload PDFs from Python, AI, Machine Learning, Deep Learning, NLP,
                or OOPs and get answers with source references from your notes.
            </p>

            <div className="mb-7 rounded-3xl border border-white/18 bg-white/6 p-4 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
                <p className="text-sm leading-6 text-blue-50/78">
                    <b className="text-white">Info</b>
                    <span className="block">
                        This assistant answers using your indexed PDFs and shows the
                        source PDF with page range when available.
                    </span>
                </p>
            </div>

            <div className="grid w-full gap-3 md:grid-cols-3">
                {prompts.map((prompt, index) => (
                    <button
                        key={index}
                        onClick={() => onPromptClick(prompt)}
                        className="rounded-3xl border border-white/16 bg-white/6 p-4 text-left text-sm leading-6 text-blue-50/82 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition duration-200 hover:-translate-y-1 hover:border-blue-100/30 hover:bg-blue-200/10 hover:text-white hover:shadow-[0_12px_34px_rgba(0,0,0,0.18)]"
                    >
                        {prompt}
                    </button>
                ))}
            </div>
        </div>
    );
}

export default WelcomeScreen;