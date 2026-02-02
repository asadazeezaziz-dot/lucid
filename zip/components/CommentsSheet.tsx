
import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Loader2, MessageSquare, Trash2, Clock } from 'lucide-react';
import { dbService } from '../services/dbService.ts';
import { auth } from '../services/firebase.ts';
import { Post, Comment, User } from '../types';

interface CommentsSheetProps {
  post: Post;
  onClose: () => void;
}

const CommentsSheet: React.FC<CommentsSheetProps> = ({ post, onClose }) => {
  const [commentText, setCommentText] = useState('');
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [comments, setComments] = useState<Comment[]>(post.comments || []);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (auth.currentUser) {
      dbService.getUser(auth.currentUser.uid).then(setUserProfile);
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !commentText.trim() || !userProfile) return;

    const newComment: Comment = {
      id: Math.random().toString(36).substring(7),
      userId: auth.currentUser.uid,
      username: userProfile.username,
      text: commentText,
      createdAt: new Date().toISOString()
    };

    setComments(prev => [...prev, newComment]);
    setCommentText('');
    
    await dbService.addCommentToPost(post.id, newComment, userProfile, post.userId, post.imageUrl);
  };

  const handleDeleteComment = async (comment: Comment) => {
    if (!auth.currentUser || comment.userId !== auth.currentUser.uid) return;
    if (window.confirm("Remove this comment?")) {
      setComments(prev => prev.filter(c => c.id !== comment.id));
      await dbService.removeCommentFromPost(post.id, comment);
    }
  };

  const formatCommentDate = (dateStr: any) => {
    if (!dateStr) return 'Just now';
    const date = new Date(dateStr);
    const diff = Math.floor((Date.now() - date.getTime()) / 1000);
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d`;
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="absolute inset-0 z-[200] flex flex-col bg-white/95 backdrop-blur-xl animate-in slide-in-from-bottom duration-300">
      <div className="h-14 flex items-center justify-between px-6 border-b border-gray-50 sticky top-0 bg-transparent z-10">
        <div className="flex items-center gap-2">
          <MessageSquare size={14} className="text-gray-400" />
          <h2 className="text-[9px] font-black uppercase tracking-[0.3em]">Comments</h2>
        </div>
        <button onClick={onClose} className="p-1.5 bg-gray-50 rounded-full aero-btn">
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-5 no-scrollbar">
        {comments.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-20 text-center grayscale">
             <MessageSquare size={32} className="mb-3" />
             <p className="text-[8px] font-black uppercase tracking-[0.3em]">No comments yet</p>
          </div>
        ) : (
          comments.map((comment, i) => {
            const isOwner = auth.currentUser && comment.userId === auth.currentUser.uid;
            return (
              <div key={comment.id || i} className="flex gap-3 animate-in fade-in slide-in-from-left-2 group">
                <img 
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.username}`} 
                  className="w-8 h-8 rounded-full object-cover bg-gray-50" 
                  alt="" 
                />
                <div className="flex-1 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h4 className="text-[11px] font-black">@{comment.username}</h4>
                      <span className="text-[8px] font-black text-gray-300 uppercase flex items-center gap-1">
                        <Clock size={8} /> {formatCommentDate(comment.createdAt)}
                      </span>
                    </div>
                    {isOwner && (
                      <button onClick={() => handleDeleteComment(comment)} className="opacity-0 group-hover:opacity-100 text-gray-200 hover:text-red-500 transition-all aero-btn">
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-600 leading-tight font-medium">{comment.text}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handlePostComment} className="p-5 border-t border-gray-50 bg-white/50 flex gap-3 pb-8">
        <input 
          autoFocus
          type="text" 
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 h-10 px-5 bg-gray-50 border-none rounded-xl text-[11px] font-bold focus:ring-1 ring-black placeholder:text-gray-300"
        />
        <button 
          type="submit" 
          disabled={!commentText.trim()} 
          className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center aero-btn disabled:opacity-20 shadow-lg"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
};

export default CommentsSheet;
