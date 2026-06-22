export type Source = {
    pdf_name: string;
    start_page?: number | null;
    end_page?: number | null;
};

export type Message = {
    role: "user" | "bot";
    text: string;
    sources?: Source[];
};

export type ChatReply = {
    answer: string;
    sources: Source[];
};
