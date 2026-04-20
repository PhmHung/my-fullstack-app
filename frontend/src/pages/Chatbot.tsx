import { useState, useRef, useEffect } from "react";
import api from "../services/api";
import { MessageCircle, Send, X, Bot } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Chào bạn! 👋\nTôi là Chatbot Classic Models.\nBạn muốn biết gì hôm nay?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    const userInput = input;
    setInput("");
    setLoading(true);

    try {
      const res = await api.post("/chat", { message: userInput });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.response },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "❌ Có lỗi kết nối. Vui lòng thử lại!" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Nút floating */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className='fixed bottom-6 right-6 bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-2xl shadow-xl flex items-center gap-2 transition-all hover:scale-110 z-50'>
          <MessageCircle size={28} />
          <span className='font-medium'>Hỏi chatbot</span>
        </button>
      )}

      {/* Chat window */}
      {isOpen && (
        <div className='fixed bottom-6 right-6 w-96 bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden z-50'>
          {/* Header */}
          <div className='bg-emerald-600 text-white px-5 py-4 flex items-center gap-3'>
            <Bot size={24} />
            <div>
              <p className='font-semibold'>Classic Models Assistant</p>
              <p className='text-xs opacity-75'>Truy vấn dữ liệu nhanh</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className='ml-auto hover:bg-white/20 p-2 rounded-xl transition-colors'>
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className='flex-1 p-4 overflow-y-auto max-h-[420px] space-y-4 bg-gray-50'>
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm ${
                    msg.role === "user" ?
                      "bg-emerald-600 text-white rounded-br-none"
                    : "bg-white shadow-sm border border-gray-100 rounded-bl-none"
                  }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className='flex justify-start'>
                <div className='bg-white shadow-sm border border-gray-100 px-4 py-3 rounded-2xl text-sm'>
                  Đang suy nghĩ...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className='p-4 border-t bg-white flex gap-2'>
            <input
              type='text'
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSend()}
              placeholder='Hỏi về doanh thu, khách hàng...'
              className='flex-1 px-5 py-3 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm'
            />
            <button
              onClick={handleSend}
              disabled={loading}
              className='bg-emerald-600 hover:bg-emerald-700 text-white px-5 rounded-2xl transition-colors'>
              <Send size={22} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
