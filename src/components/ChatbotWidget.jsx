import React, { useState, useEffect, useRef } from 'react';
import { useStore, useIssStore, useNewsStore } from '../store/useStore';
import { MessageCircle, X, Send, Trash2, Bot } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const { chatHistory, addChatMessage, clearChatHistory } = useStore();
  const { issData, currentSpeed, nearestPlace, astronautsCount } = useIssStore();
  const { news } = useNewsStore();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, chatHistory, isTyping]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');
    addChatMessage({ role: 'user', content: userMessage });
    setIsTyping(true);

    try {
      const apiKey = import.meta.env.VITE_HF_API_KEY;
      if (!apiKey) {
        throw new Error('VITE_HF_API_KEY is not configured.');
      }

      // Build context
      const newsContext = news.slice(0, 3).map(n => `- ${n.title}`).join('\n');
      const systemPrompt = `You are an AI assistant EXCLUSIVELY for the ISS Dashboard. You MUST ONLY answer based on the following current dashboard state. DO NOT guess or use outside knowledge.
Current Dashboard State:
- ISS Latitude: ${issData.lat.toFixed(4)}
- ISS Longitude: ${issData.lng.toFixed(4)}
- ISS Speed: ${currentSpeed.toFixed(0)} km/h
- Nearest Place: ${nearestPlace}
- Number of Astronauts in space: ${astronautsCount}
- Top News Headlines:
${newsContext}

If the user asks something outside this data, politely decline. Answer concisely.`;

      const response = await fetch(
        "https://router.huggingface.co/v1/chat/completions",
        {
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({ 
            model: "meta-llama/Llama-3.3-70B-Instruct:fastest",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userMessage }
            ],
            max_tokens: 150,
            temperature: 0.2
          }),
        }
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${response.status}`);
      }

      const result = await response.json();
      const botResponse = result.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response.";

      addChatMessage({ role: 'assistant', content: botResponse.trim() });
    } catch (error) {
      console.error(error);
      addChatMessage({ 
        role: 'assistant', 
        content: `Error: ${error.message}. Please check your Hugging Face API key and network.` 
      });
      toast.error('Failed to get AI response');
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-transform ${isOpen ? 'scale-0' : 'scale-100'} z-50`}
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      <div className={`fixed bottom-6 right-6 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col transition-all duration-300 transform origin-bottom-right ${isOpen ? 'scale-100 opacity-100 pointer-events-auto' : 'scale-0 opacity-0 pointer-events-none'} z-50 h-[500px] max-h-[80vh]`}>
        {/* Header */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-blue-600 text-white rounded-t-2xl">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            <h3 className="font-bold">Dashboard AI</h3>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => {
                clearChatHistory();
                toast.success('Chat cleared');
              }}
              className="p-1 hover:bg-blue-700 rounded transition"
              title="Clear Chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-blue-700 rounded transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
          {chatHistory.length === 0 && (
            <div className="text-center text-gray-500 mt-10">
              <Bot className="w-12 h-12 mx-auto mb-2 opacity-20" />
              <p className="text-sm">Hi! Ask me anything about the ISS or current news on this dashboard.</p>
            </div>
          )}
          
          {chatHistory.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-2xl ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-sm' 
                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-tl-sm'
              }`}>
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 rounded-2xl rounded-tl-sm flex gap-1 items-center">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-b-2xl">
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about ISS or News..."
              className="flex-1 bg-gray-100 dark:bg-gray-900 border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 focus:ring-0 rounded-full px-4 py-2 text-sm transition"
            />
            <button 
              type="submit"
              disabled={isTyping || !input.trim()}
              className="p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-full transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
