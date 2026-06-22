type ChatInputProps = {
    input: string;
    loading: boolean;
    setInput: (value: string) => void;
    onSend: () => void;
};

function ChatInput({ input, loading, setInput, onSend }: ChatInputProps) {
    const handleEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            onSend();
        }
    };

    return (
        <div className="border-t border-white/10 bg-white/2.5 p-3 backdrop-blur-xl sm:p-4">
            <div className="flex gap-2 rounded-[1.4rem] border border-white/18 bg-white/6.5 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_12px_32px_rgba(0,0,0,0.14)] sm:gap-3">
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleEnter}
                    placeholder="Ask Python or FastAPI questions..."
                    className="min-w-0 flex-1 bg-transparent px-3 py-3 text-white outline-none placeholder:text-blue-100/42 sm:px-4"
                />

                <button
                    onClick={onSend}
                    disabled={loading}
                    className="rounded-2xl border border-blue-100/35 bg-blue-200/85 px-5 py-3 font-semibold text-[#07172f] shadow-[0_10px_24px_rgba(42,111,202,0.18)] transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50 sm:px-6"
                >
                    Send
                </button>
            </div>
        </div>
    );
}

export default ChatInput;
