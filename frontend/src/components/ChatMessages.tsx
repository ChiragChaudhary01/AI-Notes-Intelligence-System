import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Message, Source } from "../types/chat";

type ChatMessagesProps = {
    messages: Message[];
    loading: boolean;
};

type CodeBlockProps = {
    code: string;
    language?: string;
};

function CodeBlock({ code, language }: CodeBlockProps) {
    const [copied, setCopied] = useState(false);

    const copyCode = async () => {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
    };

    return (
        <div className="my-4 overflow-hidden rounded-2xl border border-white/12 bg-[#070b18] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <div className="flex items-center justify-between border-b border-white/10 bg-white/4.5 px-4 py-2">
                <span className="text-xs font-medium uppercase tracking-wide text-blue-100/60">
                    {language || "code"}
                </span>

                <button
                    type="button"
                    onClick={copyCode}
                    className="rounded-full border border-white/12 bg-white/6 px-3 py-1 text-xs font-medium text-blue-50/80 transition hover:bg-blue-200/12 hover:text-white"
                >
                    {copied ? "Copied" : "Copy"}
                </button>
            </div>

            <pre className="message-scroll overflow-x-auto bg-transparent p-5 text-[13px] leading-7 text-slate-100">
                <code className="whitespace-pre">{code}</code>
            </pre>
        </div>
    );
}

function SourcePanel({ sources }: { sources?: Source[] }) {
    if (!sources?.length) {
        return null;
    }

    return (
        <div className="mt-5 border-t border-white/12 pt-4">
            <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-cyan-100/75">
                Sources
            </div>

            <div className="space-y-2">
                {sources.map((source, index) => (
                    <div
                        key={`${source.pdf_name}-${source.start_page}-${source.end_page}-${index}`}
                        className="rounded-xl border border-cyan-200/16 bg-cyan-200/8 px-4 py-3 text-sm text-slate-100/90"
                    >
                        <div className="wrap-break-word font-medium text-blue-50">
                            {source.pdf_name}
                        </div>

                        {formatPageLabel(source) && (
                            <div className="mt-1 text-xs font-medium text-cyan-100/72">
                                {formatPageLabel(source)}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

function formatPageLabel(source: Source) {
    const { start_page, end_page } = source;

    if (!start_page || !end_page) {
        return "";
    }

    if (start_page === end_page) {
        return `Page ${start_page}`;
    }

    return `Pages ${start_page}-${end_page}`;
}

function ChatMessages({ messages, loading }: ChatMessagesProps) {
    return (
        <div className="space-y-5">
            {messages.map((msg, index) => (
                <div
                    key={index}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"
                        }`}
                >
                    <div
                        className={`message-scroll max-w-[78%] min-w-0 overflow-x-auto overflow-y-visible wrap-break-word rounded-[1.6rem] px-6 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.10)] backdrop-blur-xl ${msg.role === "user"
                            ? "border border-blue-100/28 bg-blue-200/85 text-[#07172f] shadow-[0_10px_28px_rgba(17,72,157,0.16)]"
                            : "border border-white/12 bg-[#21203F]/88 text-slate-100 shadow-[0_18px_45px_rgba(0,0,0,0.18)]"
                            }`}
                    >
                        {msg.role === "bot" ? (
                            <>
                                <div className="prose prose-invert max-w-none wrap-break-word text-[15px] leading-8 text-slate-100
    prose-p:my-3 prose-p:leading-8
    prose-headings:mb-3 prose-headings:mt-5 prose-headings:text-white
    prose-strong:text-white prose-strong:font-semibold
    prose-ul:my-4 prose-ul:pl-6
    prose-ol:my-4 prose-ol:pl-6
    prose-li:my-2 prose-li:leading-8
    prose-a:text-cyan-200
    prose-code:rounded-md prose-code:bg-white/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:text-cyan-100 prose-code:before:content-none prose-code:after:content-none
    [&_:not(pre)>code]:wrap-break-word [&_table]:min-w-max"
                                >
                                    <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        components={{
                                            code({ className, children, ...props }) {
                                                const match = /language-(\w+)/.exec(className || "");
                                                const code = String(children).replace(/\n$/, "");

                                                if (className) {
                                                    return (
                                                        <CodeBlock
                                                            code={code}
                                                            language={match?.[1]}
                                                        />
                                                    );
                                                }

                                                return (
                                                    <code className={className} {...props}>
                                                        {children}
                                                    </code>
                                                );
                                            },
                                        }}
                                    >
                                        {msg.text}
                                    </ReactMarkdown>
                                </div>

                                <SourcePanel sources={msg.sources} />
                            </>
                        ) : (
                            <p className="wrap-break-word">{msg.text}</p>
                        )}
                    </div>
                </div>
            ))}

            {loading && (
                <div className="flex justify-start">
                    <div className="rounded-[1.35rem] border border-white/14 bg-white/6.5 px-5 py-4 text-blue-50/68 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
                        Searching...
                    </div>
                </div>
            )}
        </div>
    );
}

export default ChatMessages;
