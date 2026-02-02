
import React, { useState, useEffect } from 'react';
import { Search, ChevronRight, MessageSquare, Clock } from 'lucide-react';
import { dbService } from '../services/dbService.ts';
import { User } from '../types';

interface MessagesProps {
  currentUser: User;
  onOpenChat: (user: User) => void;
}

const Messages: React.FC<MessagesProps> = ({ currentUser, onOpenChat }) => {
  const [friends, setFriends] = useState<User[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const unsub = dbService.listenToFriends(currentUser.id, setFriends);
    return () => unsub();
  }, [currentUser.id]);

  const filtered = friends.filter(f => f.username.toLowerCase().includes(query.toLowerCase()) || f.fullName.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex-1 flex flex-col bg-white fade-in overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-50 bg-white/95 backdrop-blur-md">
        <div className="relative group">
          <input 
            type="text" 
            placeholder="Search connections..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-gray-50 border-none rounded-xl text-xs font-medium focus:ring-1 ring-black transition-all"
          />
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-black transition-colors" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {filtered.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-12 text-center opacity-10 grayscale">
            <MessageSquare size={48} strokeWidth={1} />
            <p className="mt-4 text-[9px] font-black uppercase tracking-[0.3em]">No active streams</p>
            <p className="mt-2 text-[8px] font-bold text-gray-400">Mutual connections allow for vision exchange.</p>
          </div>
        ) : (
          filtered.map(friend => (
            <div 
              key={friend.id} 
              onClick={() => onOpenChat(friend)}
              className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/80 cursor-pointer transition-colors border-b border-gray-50"
            >
              <div className="relative">
                <img src={friend.avatar} className="w-12 h-12 rounded-full object-cover border border-gray-100" alt="" />
                <div className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-white rounded-full ${friend.status === 'active' ? 'bg-green-500' : 'bg-gray-300'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xs font-bold text-gray-900 truncate">@{friend.username}</h3>
                <p className="text-[11px] text-gray-400 font-medium truncate mt-0.5">
                  {friend.status === 'active' ? 'Active now' : 'Synchronizing...'}
                </p>
              </div>
              <ChevronRight size={14} className="text-gray-100" />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Messages;
