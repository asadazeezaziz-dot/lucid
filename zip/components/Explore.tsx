
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Loader2, RefreshCcw } from 'lucide-react';
import { dbService } from '../services/dbService.ts';
import { User, Post } from '../types';

const Explore: React.FC<{ currentUser: User, onOpenProfile: (uid: string) => void }> = ({ currentUser, onOpenProfile }) => {
  const [query, setQuery] = useState('');
  const [userResults, setUserResults] = useState<User[]>([]);
  const [worldPosts, setWorldPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const startY = useRef(0);

  const loadWorldFeed = useCallback(() => {
    setRefreshing(true);
    dbService.listenToGlobalPosts((p) => {
      setWorldPosts(p);
      setRefreshing(false);
      setPullDistance(0);
    });
  }, []);

  useEffect(() => {
    loadWorldFeed();
  }, [loadWorldFeed]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (scrollRef.current?.scrollTop === 0 && query === '') {
      startY.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (scrollRef.current?.scrollTop === 0 && query === '') {
      const delta = e.touches[0].clientY - startY.current;
      if (delta > 0) {
        setPullDistance(Math.min(delta * 0.5, 80));
      }
    }
  };

  const handleTouchEnd = () => {
    if (pullDistance > 60) {
      loadWorldFeed();
    } else {
      setPullDistance(0);
    }
  };

  useEffect(() => {
    if (query.trim().length > 1) {
      setLoading(true);
      const timer = setTimeout(async () => {
        try {
          const users = await dbService.searchUsers(query.trim());
          setUserResults(users);
        } catch (e) {} finally {
          setLoading(false);
        }
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setUserResults([]);
    }
  }, [query]);

  return (
    <div 
      ref={scrollRef}
      className="flex-1 overflow-y-auto bg-white no-scrollbar relative"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pull to refresh indicator */}
      {query === '' && (
        <div 
          className="absolute top-0 left-0 right-0 flex justify-center pointer-events-none z-50 transition-transform"
          style={{ transform: `translateY(${pullDistance - 30}px)`, opacity: pullDistance / 60 }}
        >
          <div className="w-8 h-8 rounded-full bg-white shadow-xl border border-gray-100 flex items-center justify-center">
            <RefreshCcw size={14} className={`text-black ${refreshing ? 'animate-spin' : ''}`} style={{ transform: `rotate(${pullDistance * 4}deg)` }} />
          </div>
        </div>
      )}

      <div className="p-4 sticky top-0 bg-white/95 backdrop-blur-md z-20 border-b border-gray-100">
        <div className="relative flex items-center gap-3">
          <div className="flex-1 relative">
            <input 
              type="text" 
              placeholder="Search users..." 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-11 pl-12 pr-4 bg-gray-100 border-none rounded-2xl text-sm font-bold focus:ring-2 ring-black transition-all"
            />
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          </div>
        </div>
      </div>

      <div className="pb-24" style={{ transform: `translateY(${pullDistance * 0.3}px)` }}>
        {query.trim().length > 0 ? (
          <div className="p-4 space-y-4">
            {loading ? (
              <div className="flex justify-center py-12"><Loader2 className="animate-spin text-black" size={32} /></div>
            ) : userResults.length > 0 ? (
              userResults.map(user => (
                <div 
                  key={user.id} 
                  onClick={() => onOpenProfile(user.id)} 
                  className="flex items-center gap-4 p-4 bg-gray-50 rounded-3xl cursor-pointer active:scale-[0.98] active:bg-gray-100 transition-all border border-gray-100/50"
                >
                  <img src={user.avatar} className="w-14 h-14 rounded-full border-2 border-white shadow-sm object-cover" />
                  <div className="flex-1">
                    <h4 className="text-base font-black">@{user.username}</h4>
                    <p className="text-sm text-gray-400 font-bold">{user.fullName}</p>
                  </div>
                  <div className="w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-sm text-gray-300">
                    <Search size={14} />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-300 font-black uppercase tracking-widest py-12 text-xs">No users found</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-0.5 mt-0.5">
            {worldPosts.map(post => (
              <div 
                key={post.id} 
                onClick={() => onOpenProfile(post.userId)}
                className="aspect-square bg-gray-50 overflow-hidden active:opacity-80 transition-opacity"
              >
                <img src={post.imageUrl} className="w-full h-full object-cover" loading="lazy" />
              </div>
            ))}
            {worldPosts.length === 0 && !refreshing && (
              <div className="col-span-3 py-20 text-center opacity-20 grayscale">
                <Search size={48} className="mx-auto mb-4" />
                <p className="text-xs font-black uppercase tracking-widest">Feed empty</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
