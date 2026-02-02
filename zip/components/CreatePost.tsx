
import React, { useState, useRef, useEffect } from 'react';
import { X, Loader2, RotateCcw, ImageIcon, Check, ChevronLeft, ChevronRight, UserPlus, Plus, AtSign, Search, Film } from 'lucide-react';
import { dbService } from '../services/dbService';
import { auth } from '../services/firebase.ts';
import { User } from '../types';

const MAX_IMAGE_DIMENSION = 1080;
const IMAGE_QUALITY = 0.7;
const MAX_VIDEO_DURATION = 60; // seconds
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB

interface CreatePostProps {
  onComplete: () => void;
  onUploadStart?: (data: { 
    file?: File; 
    media?: string[]; 
    mode: 'post' | 'reel'; 
    caption: string; 
    thumbnail: string;
    hashtags: string[];
    tags: string[];
  }) => void;
}

const CreatePost: React.FC<CreatePostProps> = ({ onComplete, onUploadStart }) => {
  const [mode, setMode] = useState<'post' | 'reel'>('post');
  const [selectedMedia, setSelectedMedia] = useState<string[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPosting, setIsPosting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({ description: '', hashtags: '' });
  
  const [tagInput, setTagInput] = useState('');
  const [taggedUsers, setTaggedUsers] = useState<User[]>([]);
  const [userSearchResults, setUserSearchResults] = useState<User[]>([]);
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);
  const [showTagSearch, setShowTagSearch] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const currentUser = auth.currentUser;

  useEffect(() => {
    if (selectedMedia.length > 0 || videoPreview) return;
    let stream: MediaStream | null = null;
    async function initCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: true });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        console.error("Camera access denied", err);
      }
    }
    initCamera();
    return () => stream?.getTracks().forEach(t => t.stop());
  }, [selectedMedia.length, videoPreview]);

  const resizeAndCompress = (source: HTMLVideoElement | HTMLImageElement): string => {
    const canvas = document.createElement('canvas');
    let width = source instanceof HTMLVideoElement ? source.videoWidth : source.width;
    let height = source instanceof HTMLVideoElement ? source.videoHeight : source.height;

    if (width > height) {
      if (width > MAX_IMAGE_DIMENSION) {
        height *= MAX_IMAGE_DIMENSION / width;
        width = MAX_IMAGE_DIMENSION;
      }
    } else {
      if (height > MAX_IMAGE_DIMENSION) {
        width *= MAX_IMAGE_DIMENSION / height;
        height = MAX_IMAGE_DIMENSION;
      }
    }

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';
    ctx.drawImage(source, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', IMAGE_QUALITY);
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > MAX_VIDEO_SIZE) {
        alert("Video too large (Max 50MB).");
        return;
      }
      setIsProcessing(true);
      const video = document.createElement('video');
      video.preload = 'metadata';
      const objectUrl = URL.createObjectURL(file);
      video.onloadedmetadata = () => {
        setIsProcessing(false);
        if (video.duration > MAX_VIDEO_DURATION) {
          alert("Videos must be under 60 seconds.");
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setVideoFile(file);
        setVideoPreview(objectUrl);
        setMode('reel');
      };
      video.onerror = () => {
        setIsProcessing(false);
        alert("Invalid video format.");
        URL.revokeObjectURL(objectUrl);
      };
      video.src = objectUrl;
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => setSelectedMedia(prev => [...prev, resizeAndCompress(img)]);
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const extractThumbnail = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      const objectUrl = URL.createObjectURL(file);
      video.onloadeddata = () => video.currentTime = 0.5;
      video.onseeked = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth; canvas.height = video.videoHeight;
        canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(objectUrl);
        resolve(canvas.toDataURL('image/jpeg', 0.5));
      };
      video.onerror = () => resolve('');
      video.src = objectUrl;
    });
  };

  const handlePublish = async () => {
    if ((selectedMedia.length === 0 && !videoFile) || !currentUser) return;
    setIsPosting(true);

    try {
      // 1. Prepare Thumbnail locally
      let thumbnail = '';
      if (videoFile) {
        thumbnail = await extractThumbnail(videoFile);
      } else {
        thumbnail = selectedMedia[0];
      }

      // 2. Hand off to background upload in App.tsx
      if (onUploadStart) {
        onUploadStart({
          file: videoFile || undefined,
          media: selectedMedia,
          mode,
          caption: formData.description,
          thumbnail,
          hashtags: formData.hashtags.split(',').map(s => s.trim().replace('#', '')).filter(s => s),
          tags: taggedUsers.map(u => u.username)
        });
      }

      // 3. Briefly show "Preparing" then dismiss
      setTimeout(() => {
        onComplete();
      }, 1000);

    } catch (e) {
      console.error(e);
      alert("Preparation failed.");
      setIsPosting(false);
    }
  };

  const clearSelection = () => {
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    setSelectedMedia([]);
    setVideoFile(null);
    setVideoPreview(null);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col h-screen overflow-hidden">
      {isProcessing && (
        <div className="absolute inset-0 z-[200] bg-black/60 backdrop-blur-md flex flex-col items-center justify-center text-white">
          <Loader2 className="animate-spin mb-4" size={32} />
          <p className="text-[10px] font-black uppercase tracking-widest">Scanning Clip...</p>
        </div>
      )}

      {(selectedMedia.length === 0 && !videoPreview) ? (
        <>
          <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover scale-x-[-1]" />
          <div className="relative z-10 flex items-center justify-between px-5 pt-12">
            <button onClick={onComplete} className="aero-btn p-1.5 bg-black/20 rounded-full text-white backdrop-blur-md"><X size={22}/></button>
          </div>
          <div className="absolute bottom-10 left-0 right-0 z-10 flex flex-col items-center gap-6 pb-6">
            <div className="flex gap-8 bg-black/40 backdrop-blur-2xl px-6 py-2 rounded-full border border-white/5 shadow-xl scale-90">
              <button onClick={() => setMode('post')} className={`text-[8px] font-black uppercase tracking-[0.2em] transition-all ${mode === 'post' ? 'text-white' : 'text-white/30'}`}>Post</button>
              <button onClick={() => setMode('reel')} className={`text-[8px] font-black uppercase tracking-[0.2em] transition-all ${mode === 'reel' ? 'text-white' : 'text-white/30'}`}>Reel</button>
            </div>
            <div className="flex items-center gap-12">
              <button onClick={() => fileInputRef.current?.click()} className="aero-btn w-10 h-10 bg-black/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white"><ImageIcon size={18}/></button>
              <button onClick={() => videoInputRef.current?.click()} className="aero-btn w-10 h-10 bg-black/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white"><Film size={18}/></button>
            </div>
          </div>
        </>
      ) : (
        <div className="absolute inset-0 bg-white flex flex-col overflow-y-auto pb-20 fade-in no-scrollbar">
          <div className="h-14 aero-header flex items-center justify-between px-5 sticky top-0 bg-white/95 z-50">
             <button onClick={clearSelection} className="text-gray-300 text-[9px] font-black uppercase tracking-widest aero-btn">Back</button>
             <span className="text-black font-black text-xs tracking-tight">New {mode}</span>
             <button onClick={handlePublish} disabled={isPosting} className="text-black text-[9px] font-black uppercase tracking-widest aero-btn">
               {isPosting ? 'Preparing...' : 'Publish'}
             </button>
          </div>
          <div className="relative w-full aspect-[4/5] bg-gray-50 overflow-hidden shrink-0">
             {videoPreview ? <video src={videoPreview} autoPlay loop muted playsInline className="w-full h-full object-cover" /> : <img src={selectedMedia[activeIndex]} className="w-full h-full object-cover" />}
          </div>
          <div className="p-5 space-y-6">
             <textarea 
               autoFocus
               value={formData.description}
               onChange={e => setFormData({...formData, description: e.target.value})}
               placeholder={`Write a caption...`} 
               className="w-full text-[13px] font-medium focus:outline-none resize-none placeholder:text-gray-100 min-h-[80px]"
             />
          </div>
        </div>
      )}
      <input type="file" ref={fileInputRef} hidden multiple accept="image/*" onChange={handleFileUpload} />
      <input type="file" ref={videoInputRef} hidden accept="video/mp4,video/quicktime,video/x-m4v" onChange={handleVideoUpload} />
    </div>
  );
};

export default CreatePost;
