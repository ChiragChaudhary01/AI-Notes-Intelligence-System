export const allPromptCards = [
    "Explain artificial intelligence from my uploaded notes.",
    "What is machine learning according to the PDFs?",
    "Summarize deep learning in simple words.",
    "Explain NLP with examples from my study material.",
    "What is OOP and why is it useful?",
    "Explain Python basics from the uploaded PDFs.",
    "Compare machine learning and deep learning.",
    "What are neural networks?",
    "Explain supervised and unsupervised learning.",
    "What is a transformer model?",
    "Explain embeddings in simple words.",
    "What is RAG and how does it work?",
    "Give me a short summary of my Python notes.",
    "Which PDF contains information about NLP?",
    "Explain the source pages for this answer.",
    "Give me important points from machine learning.",
    "Create quick revision notes from my PDFs.",
    "Explain this topic like I am a beginner.",
    "Give me interview questions from uploaded notes.",
    "Summarize the uploaded PDF content.",
];

export const getRandomPrompts = () => {
    return [...allPromptCards].sort(() => 0.5 - Math.random()).slice(0, 3);
};