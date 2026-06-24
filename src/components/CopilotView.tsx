import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TelemetryState, TelemetryEvent } from '../types';
import { Sparkles, Send, Bot, User, Trash2, ArrowUpRight, ShieldAlert, Cpu } from 'lucide-react';

interface CopilotViewProps {
  telemetry: TelemetryState;
  events: TelemetryEvent[];
  addTelemetryEvent: (
    type: 'alert' | 'system' | 'info',
    title: string,
    description: string,
    level: 'Critical' | 'Success' | 'Info'
  ) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  provider?: string;
}

export default function CopilotView({ telemetry, events, addTelemetryEvent }: CopilotViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hello! I am your DriveSafe AI Copilot. I have real-time access to your cabin camera telemetry and fatigue tracking sensors.

Ask me anything about road safety, your current fatigue levels, or system calibration. How can I help you on your drive today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      provider: 'System',
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeProvider, setActiveProvider] = useState<string | null>(null);

  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const alertCount = events.filter((e) => e.type === 'alert').length;

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMsg('');
    setIsLoading(true);

    try {
      // Build context of telemetry to send to AI
      const telemetryContext = {
        fatigueLevel: telemetry.fatigueLevel,
        eyeState: telemetry.eyeState,
        yawnDetection: telemetry.yawnDetection,
        alertLevel: telemetry.alertLevel,
        alertCount: alertCount,
      };

      // Formulate full message history for contextual memory
      const history = messages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));
      history.push({ role: 'user', content: text });

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: history,
          telemetryContext,
        }),
      });

      const data = await response.json();

      const aiMsg: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        role: 'assistant',
        content: data.text || 'I could not synthesize a safety report at this moment.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        provider: data.provider,
      };

      setMessages((prev) => [...prev, aiMsg]);
      if (data.provider) {
        setActiveProvider(data.provider);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errMsg: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        role: 'assistant',
        content:
          '⚠️ I failed to contact the cockpit intelligence node. Please verify your internet connection and that your API keys are configured in your local environment.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        provider: 'Fallback',
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `Conversation logs reset. I am ready to receive fresh telemetry safety queries. How can I help you?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        provider: 'System',
      },
    ]);
    setActiveProvider(null);
    addTelemetryEvent('system', 'AI Copilot Logs Cleared', 'Driver reset the AI assistant conversation history.', 'Info');
  };

  const suggestionChips = [
    'Analyze my current fatigue level.',
    'Give me suggestions to stay awake on a night shift.',
    'Explain how eye aspect ratios trigger alarms.',
    'Am I safe to continue driving?',
  ];

  return (
    <div className="space-y-6 select-none h-[calc(100vh-170px)] flex flex-col">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 shrink-0">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white font-sans flex items-center gap-2">
            Safety Copilot
            <span className="inline-block py-0.5 px-2 bg-cyan-400/10 border border-cyan-400/20 text-cyan-400 rounded text-[9px] uppercase tracking-widest font-bold">
              AI Powered
            </span>
          </h2>
          <p className="text-neutral-400 text-sm mt-1">
            Grounded real-time co-driver support linked directly with onboard camera vigilance telemetries.
          </p>
        </div>

        {/* Clear Button / Active API Indicator */}
        <div className="flex items-center gap-3">
          {activeProvider && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] text-neutral-400 font-mono">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              Provider: <span className="text-cyan-400 font-bold uppercase">{activeProvider}</span>
            </div>
          )}
          <button
            onClick={clearChat}
            className="px-3.5 py-1.5 border border-white/10 hover:border-red-500/30 hover:bg-red-500/5 text-neutral-400 hover:text-red-400 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
            title="Clear Chat History"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Chat
          </button>
        </div>
      </div>

      {/* Main chat interface split: Left (Telemetry Feed recap) & Right (Chat) */}
      <div className="flex-1 min-h-0 grid grid-cols-12 gap-6 items-stretch">
        {/* Onboard telemetry context viewer */}
        <div className="col-span-12 md:col-span-4 bg-[#11131c]/40 border border-white/10 p-5 rounded-2xl flex flex-col justify-between h-full relative group">
          <div className="space-y-4">
            <span className="text-[10px] font-bold text-cyan-400 tracking-widest uppercase">
              COCKPIT STATS INJECTED
            </span>
            <h3 className="text-lg font-bold text-white leading-tight">Copilot Grounding Context</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Every message you send automatically carries these real-time cabin sensor metrics so the AI provides custom advice:
            </p>

            <div className="space-y-3 pt-2">
              {/* Fatigue Status */}
              <div className="flex justify-between items-center p-2.5 bg-white/3 border border-white/5 rounded-xl">
                <span className="text-xs text-neutral-300">Fatigue Level</span>
                <span className={`text-xs font-mono font-bold ${telemetry.fatigueLevel > 15 ? 'text-red-400' : 'text-cyan-400'}`}>
                  {telemetry.fatigueLevel.toFixed(1)}%
                </span>
              </div>

              {/* Eye State */}
              <div className="flex justify-between items-center p-2.5 bg-white/3 border border-white/5 rounded-xl">
                <span className="text-xs text-neutral-300">Eye State</span>
                <span className={`text-xs font-bold uppercase ${telemetry.eyeState === 'CLOSED' ? 'text-red-400' : 'text-cyan-400'}`}>
                  {telemetry.eyeState}
                </span>
              </div>

              {/* Yawn State */}
              <div className="flex justify-between items-center p-2.5 bg-white/3 border border-white/5 rounded-xl">
                <span className="text-xs text-neutral-300">Yawn State</span>
                <span className={`text-xs font-bold ${telemetry.yawnDetection === 'Yawning' ? 'text-red-400 font-extrabold animate-pulse' : 'text-neutral-400'}`}>
                  {telemetry.yawnDetection}
                </span>
              </div>

              {/* Active warnings count */}
              <div className="flex justify-between items-center p-2.5 bg-white/3 border border-white/5 rounded-xl">
                <span className="text-xs text-neutral-300">Session Alerts</span>
                <span className="text-xs font-mono font-bold text-neutral-200">
                  {alertCount} logged
                </span>
              </div>
            </div>
          </div>

          {/* Prompt guide note */}
          <div className="mt-4 p-3 bg-cyan-400/5 border border-cyan-400/10 rounded-xl flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-[10px] text-cyan-400 font-medium leading-relaxed">
              OpenRouter is set as the active LLM driver in your backend `.env` keys. If you want to use Gemini directly, update `AI_PROVIDER` parameter.
            </p>
          </div>
        </div>

        {/* Chat box panel */}
        <div className="col-span-12 md:col-span-8 bg-[#11131c]/50 border border-white/10 rounded-2xl flex flex-col min-h-0 h-full relative overflow-hidden">
          {/* Messages screen */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin">
            {messages.map((msg) => {
              const isAi = msg.role === 'assistant';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 max-w-[85%] ${isAi ? 'mr-auto items-start' : 'ml-auto flex-row-reverse items-start'}`}
                >
                  {/* Avatar Icon */}
                  <div
                    className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center border ${
                      isAi
                        ? 'bg-cyan-500/10 border-cyan-400/20 text-cyan-400'
                        : 'bg-indigo-500/10 border-indigo-400/20 text-indigo-400'
                    }`}
                  >
                    {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>

                  {/* Text bubble */}
                  <div className="space-y-1">
                    <div
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed font-sans whitespace-pre-wrap ${
                        isAi
                          ? 'bg-white/3 border border-white/5 text-[#e2e1ef] rounded-tl-none'
                          : 'bg-cyan-400 hover:bg-cyan-300 text-neutral-950 rounded-tr-none font-semibold'
                      }`}
                    >
                      {msg.content}
                    </div>

                    {/* Meta row info */}
                    <div
                      className={`flex items-center gap-2 text-[9px] font-mono text-neutral-500 ${
                        isAi ? 'justify-start' : 'justify-end'
                      }`}
                    >
                      <span>{msg.timestamp}</span>
                      {isAi && msg.provider && (
                        <>
                          <span>•</span>
                          <span className="text-cyan-400/60 uppercase font-bold tracking-wider">{msg.provider}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* AI Loading Bubble */}
            {isLoading && (
              <div className="mr-auto text-left max-w-[80%] flex gap-3 items-start">
                <div className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center border bg-cyan-500/10 border-cyan-400/20 text-cyan-400">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="bg-white/3 border border-white/5 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="font-mono text-[9px] text-neutral-400 uppercase tracking-widest ml-1 select-none">
                      Analyzing vehicle telemetries...
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Suggestion Chips and Input Panel */}
          <div className="p-4 border-t border-white/5 bg-[#11131c]/80 space-y-3 shrink-0">
            {/* Suggestions row */}
            <div className="flex flex-wrap gap-2 select-none justify-start">
              {suggestionChips.map((sug, index) => (
                <button
                  key={index}
                  onClick={() => handleSend(sug)}
                  disabled={isLoading}
                  className="px-3 py-1 bg-white/3 hover:bg-cyan-400/10 text-[10px] text-neutral-400 hover:text-cyan-300 rounded-full border border-white/5 hover:border-cyan-400/25 transition-all cursor-pointer active:scale-95 text-left disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 group"
                >
                  {sug}
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400" />
                </button>
              ))}
            </div>

            {/* Input Row */}
            <div className="relative">
              <input
                type="text"
                placeholder={isLoading ? 'Awaiting safety report...' : 'Ask Safety Copilot safety questions...'}
                value={inputMsg}
                disabled={isLoading}
                onChange={(e) => setInputMsg(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSend(inputMsg);
                  }
                }}
                className="w-full bg-neutral-900 border border-white/10 rounded-xl py-3 pl-4 pr-12 text-xs text-neutral-200 placeholder:text-neutral-500 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40 focus:outline-none transition-all disabled:opacity-50"
              />

              <button
                onClick={() => handleSend(inputMsg)}
                disabled={isLoading || !inputMsg.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-cyan-400 disabled:bg-neutral-800 text-neutral-950 disabled:text-neutral-600 p-1.5 rounded-lg hover:bg-cyan-300 active:scale-95 transition-all cursor-pointer shadow"
                title="Send safety query"
              >
                <Send className="w-4 h-4 fill-current" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
