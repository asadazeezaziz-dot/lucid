
export interface User {
  id: string;
  username: string;
  avatar: string;
  fullName: string;
  bio?: string;
  postsCount: number;
  followersCount: number;
  followingCount: number;
  status: 'active' | 'offline' | 'sleep';
  lastActive?: any;
  blockedUsers?: string[];
  restrictedUsers?: string[];
  pendingRequests?: string[]; // IDs of people this user has requested to follow
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  text: string;
  createdAt: any;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  imageUrl: string; 
  images?: string[]; 
  videoUrl?: string; 
  type: 'post' | 'reel';
  caption: string;
  title?: string;
  tags?: string[];
  hashtags?: string[];
  likes: number;
  likedBy?: string[];
  comments: Comment[];
  createdAt: any;
  isLiked?: boolean;
}

export interface Story {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  imageUrl: string;
  createdAt: any;
  expiresAt: any;
  viewed?: boolean;
}

export interface Notification {
  id: string;
  toUid: string;
  fromUid: string;
  fromUsername: string;
  fromAvatar: string;
  type: 'like' | 'comment' | 'follow' | 'follow_request';
  postId?: string;
  postImageUrl?: string;
  text?: string;
  timestamp: any;
  read: boolean;
  status?: 'pending' | 'accepted' | 'declined';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text?: string;
  imageUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
  timestamp: any;
}

export type View = 'home' | 'reels' | 'compose' | 'discover' | 'profile' | 'edit-profile' | 'settings' | 'user-detail' | 'inbox';
