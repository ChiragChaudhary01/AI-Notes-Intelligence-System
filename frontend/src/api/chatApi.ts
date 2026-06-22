import type { ChatReply } from "../types/chat";

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

export const sendChatMessage = async (question: string): Promise<ChatReply> => {
    const response = await fetch(`${API_BASE_URL}/ask`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
    });

    if (!response.ok) {
        throw new Error("Failed to get response");
    }

    const data: ChatReply = await response.json();

    return {
        answer: data.answer,
        sources: data.sources ?? [],
    };
};

export const uploadPdfFile = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE_URL}/upload`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.detail || "Failed to upload PDF");
    }

    return response.json();
};