import React, { useState, useRef, useEffect } from 'react';
import { ChatState, GeminiModel, Message, TweetData } from './types';
import { generateChamathResponse } from './services/geminiService';
import { parseCSV, retrieveContext } from './services/utils';
import MarkdownRenderer from './components/MarkdownRenderer';
import { MODEL_CONFIGS } from './constants';
import ChamathAvatar from './components/ChamathAvatar';

const App: React.FC = () => {
  const [state, setState] = useState<ChatState>({
    messages: [
      {
        id: 'welcome',
        role: 'model',
        content: "**Let's cut the noise.**\n\nI'm ready to talk capital allocation, efficiency, or why the math isn't mathin' in your portfolio. My archives are loaded. \n\nWhat's on your mind?",
        timestamp: Date.now(),
      }
    ],
    isLoading: false,
    selectedModel: GeminiModel.PRO,
    knowledgeBase: [],
    isKnowledgeLoading: false,
  });

  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.messages]);

  // Auto-load existing CSV files on mount
  useEffect(() => {
    const loadDefaultArchives = async () => {
      setState(prev => ({ ...prev, isKnowledgeLoading: true }));
      const filesToLoad = [
        'chamath-posts-and-replies-1.csv',
        'chamath-posts-and-replies-2.csv',
        'chamath-posts-and-replies-3.csv'
      ];

      const newTweets: TweetData[] = [];
      let loadedCount = 0;

      for (const fileName of filesToLoad) {
        try {
          const response = await fetch(fileName);
          if (response.ok) {
            const text = await response.text();
            const parsed = parseCSV(text);
            newTweets.push(...parsed);
            loadedCount++;
          } else {
            console.warn(`Could not load ${fileName}`);
          }
        } catch (e) {
          console.warn(`Failed to fetch ${fileName}`, e);
        }
      }

      if (newTweets.length > 0) {
        setState(prev => ({
          ...prev,
          knowledgeBase: [...prev.knowledgeBase, ...newTweets],
          isKnowledgeLoading: false,
          messages: [
            ...prev.messages,
            {
              id: 'system-load',
              role: 'model',
              content: `*System Note: ${newTweets.length.toLocaleString()} archive records auto-ingested. Knowledge base active.*`,
              timestamp: Date.now()
            }
          ]
        }));
      } else {
        setState(prev => ({ ...prev, isKnowledgeLoading: false }));
      }
    };

    loadDefaultArchives();
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || state.isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMsg],
      isLoading: true
    }));
    setInput('');

    try {
      // RAG Retrieval
      const context = retrieveContext(userMsg.content, state.knowledgeBase);
      
      const responseText = await generateChamathResponse(
        userMsg.content,
        state.selectedModel,
        context
      );

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: Date.now(),
      };

      setState(prev => ({
        ...prev,
        messages: [...prev.messages, botMsg],
        isLoading: false
      }));

    } catch (error) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "Network glitch. The connection is fragile. Try again.",
        timestamp: Date.now(),
        isError: true,
      };
      setState(prev => ({
        ...prev,
        messages: [...prev.messages, errorMsg],
        isLoading: false
      }));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex h-screen bg-white text-gray-900 font-sans overflow-hidden">
      
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-gray-50/50 border-r border-gray-200">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="relative group">
              <ChamathAvatar className="w-12 h-12 rounded-full border border-gray-200 object-cover shadow-sm group-hover:scale-105 transition-transform" />
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-black rounded-full border-2 border-white"></div>
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-black">ChamathGPT</h1>
              <span className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">
                {state.selectedModel.includes('flash') ? 'Flash' : 'Pro'} Intelligence
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 flex-1 overflow-y-auto">
          {/* Knowledge Base Section Removed from UI but logic remains active */}

          <div className="mb-6">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Model</h3>
            <div className="space-y-2">
              {Object.values(GeminiModel).map((model) => (
                <button
                  key={model}
                  onClick={() => setState(prev => ({ ...prev, selectedModel: model }))}
                  className={`w-full text-left p-3 rounded-lg text-sm border transition-all ${
                    state.selectedModel === model 
                      ? 'bg-black text-white border-black shadow-md' 
                      : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="font-bold">{MODEL_CONFIGS[model].label}</div>
                  <div className={`text-[11px] mt-0.5 ${state.selectedModel === model ? 'text-gray-300' : 'text-gray-400'}`}>
                    {MODEL_CONFIGS[model].description}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-200 bg-white">
          <div className="text-[10px] text-gray-400 text-center font-mono">
            Social Capital &copy; 2025 // 8090
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col h-full bg-white relative">
        
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-gray-200 bg-white/90 backdrop-blur sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <ChamathAvatar className="w-8 h-8 rounded-full border border-gray-200 object-cover" />
            <span className="font-bold text-black">ChamathGPT</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
          {state.messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex max-w-[90%] md:max-w-[75%] gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar */}
                <div className="flex-shrink-0 mt-1">
                  {msg.role === 'model' ? (
                    <ChamathAvatar className="w-10 h-10 rounded-full object-cover border border-gray-200 shadow-sm" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center text-white shadow-sm">
                      <span className="text-xs font-bold">YOU</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`
                    rounded-2xl px-6 py-4 shadow-sm text-[15px] leading-relaxed
                    ${msg.role === 'user' 
                      ? 'bg-black text-white rounded-br-none' 
                      : 'bg-white border border-gray-200 text-gray-900 rounded-bl-none'}
                  `}>
                    {msg.role === 'user' ? (
                      <div className="whitespace-pre-wrap font-medium">{msg.content}</div>
                    ) : (
                      <MarkdownRenderer content={msg.content} />
                    )}
                  </div>
                  <span className="text-[10px] text-gray-400 mt-2 font-mono uppercase tracking-wide px-1">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {state.isLoading && (
            <div className="flex w-full justify-start animate-pulse">
              <div className="flex max-w-[75%] gap-4 flex-row">
                <ChamathAvatar className="w-10 h-10 rounded-full object-cover border border-gray-200" />
                <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none px-6 py-5 shadow-sm flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white border-t border-gray-200">
          <div className="max-w-4xl mx-auto relative group">
            <div className="relative flex items-center">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about markets, SPACs, or 8090..."
                className="w-full bg-gray-50 border-gray-200 border rounded-2xl pl-5 pr-14 py-4 focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black resize-none shadow-sm text-gray-900 placeholder-gray-500 font-medium transition-all"
                rows={1}
                style={{ height: 'auto', minHeight: '60px' }}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || state.isLoading}
                className="absolute right-3 w-10 h-10 flex items-center justify-center bg-black text-white rounded-full hover:scale-105 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed transition-all shadow-md"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              </button>
            </div>
            <div className="text-center mt-3">
              <p className="text-[10px] text-gray-400 font-mono tracking-wide">
                CHAMATHGPT // POWERED BY GEMINI 3
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
