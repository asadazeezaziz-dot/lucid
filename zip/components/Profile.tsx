
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { dbService } from '../services/dbService';
import { LogOut, Loader2, Play, User as UserIcon, X, RefreshCcw, Clock, CheckCircle } from 'lucide-react';
import { User, Post } from '../types';
import { auth } from '../services/firebase.ts';

const Profile: React.FC<{ 
  user: User | null; 
  isOwn: boolean; 
  onLogout: () => void; 
  onEdit: () => void;
  onMessage: (user: User) => void;
}> = ({ user: initialUser, isOwn, onLogout, onEdit, onMessage }) => {
  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [followState, setFollowState] = useState<'none' | 'requested' | 'following'>('none');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showList, setShowList] = useState<'followers' | 'following' | null>(null);
  const [pullDistance, setPullDistance] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const startY = useRef(0);
  
  const currentUser = auth.currentUser;

  const load = useCallback(async (isManual = false) => {
    if (!initialUser) return;
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const data = await dbService.getUser(initialUser.id);
      setProfile(data);
      if (currentUser && !isOwn) {
        const following = await dbService.isFollowing(currentUser.uid, initialUser.id);
        const requested = await dbService.isRequested(currentUser.uid, initialUser.id);
        
        if (following) setFollowState('following');
        else if (requested) setFollowState('requested');
        else setFollowState('none');
      }
    } catch (e) {
      console.warn("Profile fetch failed", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setPullDistance(0);
    }
  }, [initialUser, isOwn, currentUser]);

  useEffect(() => {
    load();
    if (initialUser?.id) {
      const unsub = dbService.listenToUserPosts(initialUser.id, setPosts);
      return () => unsub();
    }
  }, [initialUser?.id, load]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (scrollRef.current?.scrollTop === 0) startY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (scrollRef.current?.scrollTop === 0) {
      const delta = e.touches[0].clientY - startY.current;
      if (delta > 0) setPullDistance(Math.min(delta * 0.45, 90));
    }
  };

  const handleTouchEnd = () => {
    if (pullDistance > 65) load(true);
    else setPullDistance(0);
  };

  const handleFollowAction = async () => {
    if (!currentUser || !profile) return;
    const oldState = followState;
    try {
      const nextState = oldState === 'none' ? 'requested' : 'none';
      setFollowState(nextState);
      await dbService.toggleFollow(currentUser.uid, profile.id, oldState);
      if (oldState === 'following') {
         setProfile(prev => prev ? { ...prev, followersCount: Math.max(0, prev.followersCount - 1) } : null);
      }
    } catch (e) {
      setFollowState(oldState);
    }
  };

  const canChat = isOwn || followState === 'following';

  if (loading) return <div className="flex-1 flex items-center justify-center bg-white"><Loader2 className="animate-spin text-black" size={32} /></div>;
  if (!profile) return (
    <div className="flex-1 flex flex-col items-center justify-center bg-white p-10 text-center animate-fade-in">
      <X size={48} className="text-gray-100 mb-4" />
      <p className="text-[11px] font-black uppercase tracking-widest text-gray-300">Profile Unavailable</p>
    </div>
  );

  return (
    <div 
      ref={scrollRef}
      className="flex-1 overflow-y-auto bg-white no-scrollbar pb-20 animate-fade-in relative"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div 
        className="absolute top-0 left-0 right-0 flex justify-center pointer-events-none z-50 transition-all duration-300"
        style={{ transform: `translateY(${pullDistance - 40}px)`, opacity: pullDistance / 60 }}
      >
        <div className="w-10 h-10 rounded-full bg-white shadow-2xl border border-gray-100 flex items-center justify-center">
          <RefreshCcw size={16} className={`text-black ${refreshing ? 'animate-spin' : ''}`} style={{ transform: `rotate(${pullDistance * 4}deg)` }} />
        </div>
      </div>

      <div style={{ transform: `translateY(${pullDistance * 0.25}px)` }}>
        <div className="px-6 py-10 space-y-10">
          <div className="flex items-center gap-12">
            <div className="relative aero-btn">
              <img src={profile.avatar} className="w-24 h-24 rounded-full object-cover border border-gray-100 shadow-xl" />
              <div className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-[3px] border-white ${profile.status === 'active' ? 'bg-green-500' : 'bg-gray-300'}`} />
            </div>
            <div className="flex-1 flex justify-between gap-4">
              <div className="text-center aero-btn">
                <p className="text-xl font-black text-black tracking-tighter">{posts.length}</p>
                <p className="text-[10px] uppercase font-bold text-gray-400">Posts</p>
              </div>
              <div onClick={() => setShowList('followers')} className="text-center cursor-pointer aero-btn">
                <p className="text-xl font-black text-black tracking-tighter">{profile.followersCount}</p>
                <p className="text-[10px] uppercase font-bold text-gray-400">Followers</p>
              </div>
              <div onClick={() => setShowList('following')} className="text-center cursor-pointer aero-btn">
                <p className="text-xl font-black text-black tracking-tighter">{profile.followingCount}</p>
                <p className="text-[10px] uppercase font-bold text-gray-400">Following</p>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-black tracking-tighter text-black">{profile.fullName}</h2>
            <p className="text-[14px] text-gray-500 leading-snug font-medium max-w-[85%]">{profile.bio || "No bio yet."}</p>
          </div>

          <div className="flex gap-3">
            {isOwn ? (
              <button onClick={onEdit} className="aero-btn flex-1 h-12 bg-black text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-black/5">Edit Profile</button>
            ) : (
              <>
                <button 
                  onClick={handleFollowAction} 
                  className={`aero-btn flex-1 h-12 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                    followState === 'requested' ? 'bg-gray-100 text-gray-400 border border-gray-200' : 
                    followState === 'following' ? 'bg-gray-50 text-black border border-gray-200' : 
                    'bg-black text-white shadow-xl shadow-black/10'
                  }`}
                >
                  {followState === 'requested' && <Clock size={14} />}
                  {followState === 'following' && <CheckCircle size={14} />}
                  {followState === 'requested' ? 'Requested' : followState === 'following' ? 'Following' : 'Follow'}
                </button>
                <button 
                  onClick={() => canChat ? onMessage(profile) : alert("Follow back to message.")} 
                  className={`aero-btn flex-1 h-12 border border-gray-100 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-opacity ${canChat ? 'bg-gray-50 text-black' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}
                >
                  Message
                </button>
              </>
            )}
          </div>
        </div>

        {followState === 'following' || isOwn ? (
          <div className="grid grid-cols-3 gap-[2px] border-t border-gray-50/50 pt-[2px]">
            {posts.map((post, idx) => (
              <div 
                key={post.id} 
                className="aspect-square bg-gray-50 overflow-hidden relative group cursor-pointer aero-btn animate-fade-in"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <img src={post.imageUrl} className="w-full h-full object-cover" loading="lazy" />
                {post.type === 'reel' && <div className="absolute top-2 right-2"><Play size={12} fill="white" className="text-white drop-shadow-md"/></div>}
              </div>
            ))}
            {posts.length === 0 && (
               <div className="col-span-3 py-24 text-center opacity-10">
                 <p className="text-[11px] font-black uppercase tracking-widest">No posts yet</p>
               </div>
            )}
          </div>
        ) : (
          <div className="border-t border-gray-50 py-24 text-center space-y-4 px-12 animate-fade-in">
            <Clock size={44} className="mx-auto text-gray-100" />
            <p className="text-[11px] font-black uppercase tracking-[0.4em] text-gray-200">Waiting...</p>
            <p className="text-[12px] font-medium text-gray-400">This profile is private. Send a request to see their posts.</p>
          </div>
        )}
      </div>

      {showList && (
        <div className="fixed inset-0 z-[150] bg-white flex flex-col animate-slide-right">
          <div className="h-14 flex items-center justify-between px-6 border-b border-gray-50 ios-shadow">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em]">{showList}</h2>
            <button onClick={() => setShowList(null)} className="aero-btn p-2 bg-gray-50 rounded-full"><X size={18}/></button>
          </div>
          <div className="flex-1 overflow-y-auto p-12 text-center flex flex-col items-center justify-center grayscale opacity-10">
            <UserIcon size={56} className="mb-6" />
            <p className="text-[11px] font-black uppercase tracking-widest">Connection List Locked</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
