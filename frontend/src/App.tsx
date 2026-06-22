import { useState } from "react";
import Header from "./components/Header";
import WelcomeScreen from "./components/WelcomeScreen";
import ChatMessages from "./components/ChatMessages";
import ChatInput from "./components/ChatInput";
import { sendChatMessage } from "./api/chatApi";
import { getRandomPrompts } from "./constants/prompts";
import type { Message } from "./types/chat";
import UploadModal from "./components/UploadModal";

const randomPrompts = getRandomPrompts();

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const clearChat = () => {
    setMessages([]);
    setInput("");
    setLoading(false);
  };

  const sendMessage = async (text?: string) => {
    const userMessage = text || input;

    if (!userMessage.trim()) return;

    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      const botReply = await sendChatMessage(userMessage);

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: botReply.answer,
          sources: botReply.sources,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const showWelcome = messages.length === 0;

  return (
    <div className="app-shell min-h-screen overflow-hidden bg-[#070716] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(105,63,190,0.28),transparent_34%),radial-gradient(circle_at_82%_18%,rgba(35,131,220,0.18),transparent_32%),linear-gradient(145deg,#080717_0%,#161033_46%,#071d3d_100%)]" />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-72 bg-[linear-gradient(180deg,transparent,rgba(40,112,194,0.18))]" />

      <Header
        onClear={clearChat}
        canClear={messages.length > 0}
        onUploadClick={() => setIsUploadOpen(true)}
      />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-5 sm:px-6 sm:pt-5">
        <main className="glass-panel flex min-h-0 flex-1 flex-col overflow-hidden rounded-4xl border border-white/20 bg-[#ffffff0d] shadow-[0_22px_70px_rgba(0,0,0,0.28)] backdrop-blur-2xl">
          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
            {showWelcome ? (
              <WelcomeScreen
                prompts={randomPrompts}
                onPromptClick={sendMessage}
              />
            ) : (
              <ChatMessages messages={messages} loading={loading} />
            )}
          </div>

          <ChatInput
            input={input}
            loading={loading}
            setInput={setInput}
            onSend={() => sendMessage()}
          />
        </main>
      </div>

      <UploadModal
        open={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
      />
    </div>
  );
}

export default App;
