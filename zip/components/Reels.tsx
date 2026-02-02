
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { dbService } from '../services/dbService';
import { auth } from '../services/firebase.ts';
import { Heart, MessageCircle, Share2, Music, Camera, Volume2, VolumeX, User as UserIcon } from 'lucide-react';
import { Post } from '../types';

interface ReelItemProps {
  post: Post;
  isActive: boolean;
  onViewProfile: (uid: string) => void;
  onOpenComments: (post: Post) => void;
}

const ReelItem: React.FC<ReelItemProps> = ({ post, isActive, onViewProfile, onOpenComments }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes);
  const [isMuted, setIsMuted] = useState(true);
  const [showStatus, setShowStatus] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const currentUser = auth.currentUser;

  useEffect(() => {
    if (currentUser && post.likedBy) {
      setIsLiked(post.likedBy.includes(currentUser.uid));
    }
  }, [currentUser, post.likedBy]);

  useEffect(() => {
    if (videoRef.current) {
      if (isActive) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
  }, [isActive]);

  const handleLike = async () => {
    if (!currentUser) return;
    const nextState = !isLiked;
    setIsLiked(nextState);
    setLikesCount(prev => nextState ? prev + 1 : prev - 1);
    await dbService.toggleLikePost(post.id, currentUser.uid, isLiked);
  };

  const toggleMute = () => {
    if (videoRef.current) {
      const nextMute = !isMuted;
      videoRef.current.muted = nextMute;
      setIsMuted(nextMute);
      setShowStatus(true);
      setTimeout(() => setShowStatus(false), 800);
    }
  };

  return (
    <div className="relative h-screen w-full bg-black snap-start overflow-hidden flex flex-col justify-center">
      <video
        ref={videoRef}
        src={post.videoUrl}
        className="h-full w-full object-cover"
        loop
        muted={isMuted}
        playsInline
        onClick={toggleMute}
      />

      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60 pointer-events-none" />

      {/* Right Actions */}
      <div className="absolute right-4 bottom-24 flex flex-col gap-6 items-center z-10">
        <div className="flex flex-col items-center gap-1.5">
          <button onClick={handleLike} className="aero-btn p-3 bg-white/10 backdrop-blur-xl rounded-full text-white shadow-2xl">
            <Heart size={28} fill={isLiked ? "red" : "none"} strokeWidth={2.5} className={isLiked ? 'text-red-500 animate-heart-pop' : ''} />
          </button>
          <span className="text-[10px] font-black text-white ios-shadow-text">{likesCount.toLocaleString()}</span>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <button onClick={() => onOpenComments(post)} className="aero-btn p-3 bg-white/10 backdrop-blur-xl rounded-full text-white shadow-2xl">
            <MessageCircle size={28} strokeWidth={2.5} />
          </button>
          <span className="text-[10px] font-black text-white ios-shadow-text">{post.comments?.length || 0}</span>
        </div>

        <button className="aero-btn p-3 bg-white/10 backdrop-blur-xl rounded-full text-white shadow-2xl">
          <Share2 size={28} strokeWidth={2.5} />
        </button>

        <div className="w-10 h-10 rounded-full border-2 border-white/40 overflow-hidden shadow-2xl animate-spin-slow">
           <img src={post.userAvatar} className="w-full h-full object-cover" />
        </div>
      </div>

      {/* Bottom Info */}
      <div className="absolute left-4 bottom-24 right-20 z-10 space-y-4">
        <div onClick={() => onViewProfile(post.userId)} className="flex items-center gap-3 cursor-pointer aero-btn w-fit">
          <img src={post.userAvatar} className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-xl" />
          <span className="text-sm font-black text-white ios-shadow-text">@{post.username}</span>
          <button className="px-3 py-1 bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-[9px] font-black text-white uppercase tracking-widest">Follow</button>
        </div>

        <p className="text-[13px] text-white/90 font-medium leading-snug ios-shadow-text line-clamp-2">
          {post.caption}
        </p>

        <div className="flex items-center gap-2 text-white/70 overflow-hidden">
          <Music size={12} />
          <div className="whitespace-nowrap animate-marquee text-[10px] font-black uppercase tracking-widest">
             Original Audio — @{post.username}
          </div>
        </div>
      </div>
      
      {showStatus && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="p-6 bg-black/40 backdrop-blur-md rounded-full text-white animate-fade-out">
            {isMuted ? <VolumeX size={48} /> : <Volume2 size={48} />}
          </div>
        </div>
      )}
    </div>
  );
};

const Reels: React.FC<{ onViewProfile: (uid: string) => void; onOpenComments: (post: Post) => void }> = ({ onViewProfile, onOpenComments }) => {
  const [reels, setReels] = useState<Post[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = dbService.listenToReels(setReels);
    return () => unsub();
  }, []);

  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      const scrollPos = containerRef.current.scrollTop;
      const height = containerRef.current.clientHeight;
      const index = Math.round(scrollPos / height);
      if (index !== activeIndex) {
        setActiveIndex(index);
      }
    }
  }, [activeIndex]);

  if (reels.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-black text-white p-10 text-center">
         <div className="w-10 h-10 border-2 border-white/10 border-t-white rounded-full animate-spin mb-4" />
         <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Tuning short-form signals...</p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto snap-y snap-mandatory no-scrollbar bg-black"
    >
      <div className="absolute top-12 left-6 z-50 pointer-events-none">
         <h1 className="text-white font-black text-2xl ios-shadow-text">Reels</h1>
      </div>
      <div className="absolute top-12 right-6 z-50">
         <button className="aero-btn text-white ios-shadow-text"><Camera size={24} /></button>
      </div>

      {reels.map((reel, i) => (
        <ReelItem 
          key={reel.id} 
          post={reel} 
          isActive={i === activeIndex} 
          onViewProfile={onViewProfile}
          onOpenComments={onOpenComments}
        />
      ))}
    </div>
  );
};

export default Reels;
