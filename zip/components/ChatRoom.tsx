
import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Send, Camera, Mic, Image as ImageIcon, Plus, MoreHorizontal } from 'lucide-react';
import { dbService } from '../services/dbService.ts';
import { User, ChatMessage } from '../types';

const ChatRoom: React.FC<{ currentUser: User; targetUser: User; onBack: () => void }> = ({ currentUser, targetUser, onBack }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    const unsub = dbService.listenToMessages(currentUser.id, targetUser.id, setMessages);
    return () => unsub();
  }, [currentUser.id, targetUser.id]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText('');
    await dbService.sendMessage(currentUser.id, targetUser.id, { text });
  };

  return (
    <div className="flex-1 flex flex-col bg-white h-screen overflow-hidden fade-in relative z-[100]">
      {/* Header */}
      <div className="h-14 aero-header flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="aero-btn p-1 -ml-1 text-black"><ChevronLeft size={24} /></button>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <img src={targetUser.avatar} className="w-9 h-9 rounded-full object-cover border border-gray-100" />
              <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full status-dot border-2 border-white ${targetUser.status === 'active' ? 'bg-green-500' : 'bg-gray-300'}`} />
            </div>
            <div>
              <h2 className="text-[13px] font-black text-black leading-none">@{targetUser.username}</h2>
              <p className="text-[9px] font-bold text-gray-400 mt-1 uppercase tracking-widest">{targetUser.status === 'active' ? 'Active now' : 'Offline'}</p>
            </div>
          </div>
        </div>
        <button className="aero-btn text-gray-300"><MoreHorizontal size={20}/></button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6 no-scrollbar bg-gray-50/20">
        {messages.map((msg, i) => {
          const isMe = msg.senderId === currentUser.id;
          return (
            <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
              <div className={`max-w-[80%] px-5 py-3 rounded-2xl text-[13px] font-semibold transition-all ${
                isMe 
                  ? 'bg-black text-white rounded-br-none shadow-lg shadow-black/5' 
                  : 'bg-white text-gray-800 rounded-bl-none border border-gray-100 shadow-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="px-5 py-4 flex items-center gap-3 bg-white border-t border-gray-50">
        <button type="button" className="aero-btn w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-300"><Plus size={20} /></button>
        <div className="flex-1 relative flex items-center group">
          <input 
            value={inputText} 
            onChange={e => setInputText(e.target.value)} 
            placeholder="Type message..." 
            className="w-full h-11 px-5 bg-gray-100 border-none rounded-2xl text-[13px] font-bold focus:ring-1 ring-black placeholder:text-gray-300 transition-all focus:bg-white" 
          />
        </div>
        {inputText.trim() ? (
          <button 
            type="submit" 
            className="aero-btn w-11 h-11 bg-black text-white rounded-2xl flex items-center justify-center shadow-xl shadow-black/10"
          >
            <Send size={18} />
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button type="button" className="aero-btn w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-300"><ImageIcon size={18} /></button>
            <button 
              onPointerDown={() => setIsRecording(true)}
              onPointerUp={() => setIsRecording(false)}
              type="button" 
              className={`aero-btn w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${isRecording ? 'bg-red-500 text-white recording' : 'bg-gray-50 text-gray-300'}`}
            >
              <Mic size={20} />
            </button>
          </div>
        )}
      </form>
      <div className="h-4 bg-white" /> {/* Mobile home indicator spacing */}
    </div>
  );
};

export default ChatRoom;
