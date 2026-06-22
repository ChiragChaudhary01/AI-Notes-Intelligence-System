import { useState } from "react";
import { uploadPdfFile } from "../api/chatApi";

type UploadModalProps = {
    open: boolean;
    onClose: () => void;
};

function UploadModal({ open, onClose }: UploadModalProps) {
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [message, setMessage] = useState("");

    if (!open) return null;

    const handleUpload = async () => {
        if (!file) {
            setMessage("Please select a PDF file first.");
            return;
        }

        try {
            setIsUploading(true);
            setMessage("");

            await uploadPdfFile(file);

            setMessage("PDF uploaded and indexed successfully.");
            setFile(null);
        } catch (error) {
            setMessage(error instanceof Error ? error.message : "Upload failed.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-100 grid place-items-center bg-black/60 px-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#17122f] p-5 shadow-[0_20px_70px_rgba(0,0,0,0.55)]">
                <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold text-white">Upload Study PDF</h2>
                        <p className="mt-1 text-sm text-sky-100/60">
                            Add a new PDF to your knowledge base.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full border border-white/10 px-3 py-1 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
                    >
                        ✕
                    </button>
                </div>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-white/4 px-4 py-8 text-center transition hover:bg-white/[0.07]">
                    <span className="text-sm font-medium text-white">
                        {file ? file.name : "Choose PDF file"}
                    </span>
                    <span className="mt-1 text-xs text-sky-100/50">
                        Only PDF files are supported
                    </span>

                    <input
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={(event) => {
                            setFile(event.target.files?.[0] ?? null);
                            setMessage("");
                        }}
                    />
                </label>

                {message && (
                    <p className="mt-3 text-sm text-sky-100/75">
                        {message}
                    </p>
                )}

                <button
                    type="button"
                    onClick={handleUpload}
                    disabled={isUploading}
                    className="mt-5 w-full rounded-full bg-blue-300/90 px-4 py-3 text-sm font-semibold text-[#17122f] transition hover:bg-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isUploading ? "Uploading..." : "Upload PDF"}
                </button>
            </div>
        </div>
    );
}

export default UploadModal;