
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { dbService } from '../services/dbService';
import { auth } from '../services/firebase.ts';
import { Heart, MessageCircle, MoreHorizontal, Share2, Bookmark, RefreshCcw, ChevronLeft, ChevronRight, Loader2, Trash2, Play, Volume2, VolumeX, Pause } from 'lucide-react';
import { Post, Story } from '../types';

interface HomeFeedProps {
  onOpenComments: (post: Post) => void;
  onViewProfile: (userId: string) => void;
  uploadStatus?: { progress: number; thumbnail: string; active: boolean };
}

const PostMedia: React.FC<{ post: Post; isLiked: boolean; onLike: () => void }> = ({ post, isLiked, onLike }) => {
  const [index, setIndex] = useState(0);
  const [showHeart, setShowHeart] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [showPlayIcon, setShowPlayIcon] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStart = useRef<number | null>(null);

  const images = post.images && post.images.length > 0 ? post.images : [post.imageUrl];

  const handleDoubleTap = () => {
    setShowHeart(true);
    onLike();
    setTimeout(() => setShowHeart(false), 800);
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setShowPlayIcon(true);
        setTimeout(() => setShowPlayIcon(false), 600);
      } else {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      const nextMute = !isMuted;
      // Explicitly override muted attribute and set volume for iOS/Chrome
      videoRef.current.muted = nextMute;
      videoRef.current.volume = nextMute ? 0 : 1;
      setIsMuted(nextMute);
    }
  };

  if (post.videoUrl) {
    return (
      <div className="relative aspect-square overflow-hidden bg-black ios-shadow group select-none" onDoubleClick={handleDoubleTap}>
        <video 
          ref={videoRef}
          src={post.videoUrl} 
          className="w-full h-full object-cover" 
          loop 
          muted={isMuted}
          playsInline
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
        <div className="absolute inset-0 flex items-center justify-center cursor-pointer" onClick={togglePlay}>
          {(!isPlaying || showPlayIcon) && (
            <div className="p-4 bg-black/30 backdrop-blur-md rounded-full text-white animate-in zoom-in-50 duration-200">
              {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" />}
            </div>
          )}
        </div>
        <button 
          onClick={toggleMute}
          className="absolute bottom-4 right-4 p-2.5 bg-black/40 backdrop-blur-md rounded-full text-white aero-btn shadow-lg"
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} /> }
        </button>
        {showHeart && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <Heart size={80} fill="white" className="text-white animate-heart-pop drop-shadow-2xl" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      className="relative aspect-square overflow-hidden bg-gray-50 select-none touch-pan-y ios-shadow"
      onDoubleClick={handleDoubleTap}
    >
      <div 
        className="flex h-full transition-transform duration-500 cubic-bezier(0.16, 1, 0.3, 1)"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {images.map((img, i) => (
          <img key={i} src={img} className="w-full h-full object-cover shrink-0" loading="lazy" />
        ))}
      </div>
      {showHeart && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <Heart size={80} fill="white" className="text-white animate-heart-pop drop-shadow-2xl" />
        </div>
      )}
    </div>
  );
};

const HomeFeed: React.FC<HomeFeedProps> = ({ onOpenComments, onViewProfile, uploadStatus }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [pullDistance, setPullDistance] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const startY = useRef(0);

  const currentUser = auth.currentUser;

  const loadData = useCallback(async () => {
    setRefreshing(true);
    dbService.listenToGlobalPosts((p) => {
      setPosts(p);
      setLoading(false);
      setRefreshing(false);
      setPullDistance(0);
    });
    dbService.listenToStories(setStories);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleLike = async (post: Post) => {
    if (!currentUser) return;
    const isLiked = post.likedBy?.includes(currentUser.uid);
    await dbService.toggleLikePost(post.id, currentUser.uid, !!isLiked);
  };

  if (loading) return (
    <div className="flex-1 flex items-center justify-center bg-white">
      <div className="w-6 h-6 border-2 border-black/5 border-t-black rounded-full animate-spin" />
    </div>
  );

  return (
    <div 
      ref={scrollRef}
      className="flex-1 overflow-y-auto no-scrollbar bg-white pb-20 relative"
    >
      {/* Background Upload Progress Bar */}
      {uploadStatus?.active && (
        <div className="w-full px-4 py-3 bg-white border-b border-gray-100 flex items-center gap-3 animate-in slide-in-from-top duration-500">
           <img src={uploadStatus.thumbnail} className="w-10 h-10 rounded-lg object-cover bg-gray-100" />
           <div className="flex-1 space-y-1.5">
              <div className="flex justify-between items-center">
                 <span className="text-[10px] font-black uppercase tracking-widest text-black">Uploading Vision...</span>
                 <span className="text-[10px] font-black text-blue-500">{Math.round(uploadStatus.progress)}%</span>
              </div>
              <div className="h-1 bg-gray-50 rounded-full overflow-hidden">
                 <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${uploadStatus.progress}%` }} />
              </div>
           </div>
        </div>
      )}

      <div className="flex gap-4 px-4 py-6 border-b border-gray-50 overflow-x-auto no-scrollbar bg-white">
        {stories.map(story => (
          <button key={story.id} onClick={() => onViewProfile(story.userId)} className="aero-btn shrink-0 flex flex-col items-center gap-2">
            <div className="w-[66px] h-[66px] rounded-full p-[2.5px] bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 ring-2 ring-offset-2 ring-white shadow-md">
              <img src={story.userAvatar} className="w-full h-full rounded-full object-cover border-2 border-white" />
            </div>
            <span className="text-[9px] font-black text-gray-400 truncate w-14 text-center">@{story.username}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col">
        {posts.map((post) => {
          const isLiked = currentUser && post.likedBy?.includes(currentUser.uid);
          const isOwner = currentUser && post.userId === currentUser.uid;
          return (
            <div key={post.id} className="w-full bg-white border-b border-gray-50/50 pb-6 animate-fade-in">
              <div className="flex items-center justify-between px-4 py-3">
                <div onClick={() => onViewProfile(post.userId)} className="flex items-center gap-3 cursor-pointer aero-btn">
                  <img src={post.userAvatar} className="w-9 h-9 rounded-full object-cover border border-gray-100" />
                  <span className="text-[12px] font-black text-black tracking-tight">@{post.username}</span>
                </div>
              </div>
              <PostMedia post={post} isLiked={!!isLiked} onLike={() => toggleLike(post)} />
              <div className="px-4 py-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    <button onClick={() => toggleLike(post)} className={`aero-btn transition-colors ${isLiked ? 'text-red-500' : 'text-black'}`}>
                      <Heart size={24} fill={isLiked ? "currentColor" : "none"} strokeWidth={2.5} className={isLiked ? 'animate-heart-pop' : ''} />
                    </button>
                    <button onClick={() => onOpenComments(post)} className="aero-btn text-black">
                      <MessageCircle size={24} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[12px] font-black text-black tracking-tight">{post.likes.toLocaleString()} likes</p>
                  <div className="text-[12px] leading-snug text-gray-800">
                    <span onClick={() => onViewProfile(post.userId)} className="font-black mr-2 tracking-tight cursor-pointer">@{post.username}</span>
                    {post.caption}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HomeFeed;
