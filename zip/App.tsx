
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import { AeroHeader, AeroNav } from './components/AeroUI';
import HomeFeed from './components/HomeFeed';
import Explore from './components/Explore';
import CreatePost from './components/CreatePost';
import Profile from './components/Profile';
import Messages from './components/Messages';
import Login from './components/Login';
import Onboarding from './components/Onboarding';
import ChatRoom from './components/ChatRoom';
import CommentsSheet from './components/CommentsSheet';
import Settings from './components/Settings';
import EditProfile from './components/EditProfile';
import Reels from './components/Reels';
import { View, User, Post, Notification } from './types';
import { Bell, MessageCircle, ChevronLeft, Settings as SettingsIcon, X, Check, Clock } from 'lucide-react';
import { auth } from './services/firebase.ts';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { dbService } from './services/dbService.ts';

const App: React.FC = () => {
  const [authStage, setAuthStage] = useState<'loading' | 'login' | 'onboarding' | 'authenticated'>('loading');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>('home');
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [activeChatUser, setActiveChatUser] = useState<User | null>(null);
  const [selectedPostComments, setSelectedPostComments] = useState<Post | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  
  // Background Upload State
  const [backgroundUpload, setBackgroundUpload] = useState<{
    active: boolean;
    progress: number;
    thumbnail: string;
  }>({ active: false, progress: 0, thumbnail: '' });

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const userData = await dbService.getUser(fbUser.uid);
          if (userData && userData.username) {
            setCurrentUser(userData);
            setAuthStage('authenticated');
            dbService.updateStatus(fbUser.uid, 'active');
          } else { setAuthStage('onboarding'); }
        } catch (e) { setAuthStage('login'); }
      } else {
        setAuthStage('login');
        setCurrentUser(null);
      }
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (currentUser?.id) {
      const unsub = dbService.listenToNotifications(currentUser.id, setNotifications);
      return () => unsub();
    }
  }, [currentUser?.id]);

  const navigateToProfile = async (uid: string) => {
    if (uid === currentUser?.id) {
      setCurrentView('profile');
      setViewingUser(null);
      return;
    }
    const user = await dbService.getUser(uid);
    if (user) {
      setViewingUser(user);
      setCurrentView('user-detail');
    }
  };

  const handleStartBackgroundUpload = async (data: any) => {
    if (!currentUser) return;
    setBackgroundUpload({ active: true, progress: 0, thumbnail: data.thumbnail });

    try {
      let videoUrl = '';
      let imageUrl = '';
      let imageUrls: string[] = [];

      if (data.file) {
        // Resumable video upload
        imageUrl = await dbService.uploadImage(`posts/${currentUser.id}/${Date.now()}_thumb.jpg`, data.thumbnail);
        videoUrl = await dbService.uploadVideoResumable(
          `posts/${currentUser.id}/${Date.now()}.mp4`, 
          data.file, 
          (prog) => setBackgroundUpload(prev => ({ ...prev, progress: Math.max(prog, prev.progress) }))
        );
      } else {
        // Image set upload
        const uploadPromises = data.media.map((base64: string, index: number) => {
          return dbService.uploadImage(`posts/${currentUser.id}/${Date.now()}_${index}.jpg`, base64);
        });
        imageUrls = await Promise.all(uploadPromises);
        imageUrl = imageUrls[0];
        setBackgroundUpload(prev => ({ ...prev, progress: 90 }));
      }

      await dbService.createPost({
        userId: currentUser.id,
        username: currentUser.username,
        userAvatar: currentUser.avatar,
        imageUrl,
        videoUrl,
        images: imageUrls,
        type: data.mode,
        caption: data.caption,
        hashtags: data.hashtags,
        tags: data.tags
      });

      setBackgroundUpload(prev => ({ ...prev, progress: 100 }));
      setTimeout(() => setBackgroundUpload({ active: false, progress: 0, thumbnail: '' }), 1500);

    } catch (e) {
      console.error(e);
      alert("Upload failed. Try again later.");
      setBackgroundUpload({ active: false, progress: 0, thumbnail: '' });
    }
  };

  if (authStage === 'loading') return (
    <div className="h-screen w-full flex items-center justify-center bg-white">
      <div className="w-6 h-6 border-2 border-black/5 border-t-black rounded-full animate-spin" />
    </div>
  );

  if (authStage === 'login') return <Layout><Login onLogin={() => {}} /></Layout>;
  if (authStage === 'onboarding') return <Layout><Onboarding onComplete={() => setAuthStage('authenticated')} /></Layout>;

  const isDetailView = currentView === 'user-detail';
  const isOwnProfile = currentView === 'profile';
  const isReelsView = currentView === 'reels';
  const showNavbar = !isDetailView && currentView !== 'compose' && !activeChatUser && !showSettings && !showNotifs;
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Layout>
      {activeChatUser ? (
        <ChatRoom currentUser={currentUser!} targetUser={activeChatUser} onBack={() => setActiveChatUser(null)} />
      ) : currentView === 'compose' ? (
        <CreatePost onComplete={() => setCurrentView('home')} onUploadStart={handleStartBackgroundUpload} />
      ) : (
        <div className="flex-1 flex flex-col h-full relative">
          {!showSettings && !showNotifs && !isReelsView && (
            <AeroHeader 
              title={isOwnProfile ? currentUser?.username || "profile" : isDetailView && viewingUser ? viewingUser.username : "lucid"} 
              leftAction={isDetailView ? (
                <button onClick={() => { setCurrentView('home'); setViewingUser(null); }} className="aero-btn"><ChevronLeft size={22} /></button>
              ) : null}
              rightAction={isOwnProfile ? (
                <button onClick={() => setShowSettings(true)} className="aero-btn"><SettingsIcon size={20} /></button>
              ) : (
                <>
                  <button onClick={() => setShowNotifs(true)} className="aero-btn relative">
                    <Bell size={20} className={unreadCount > 0 ? 'text-black' : 'text-gray-300'} />
                  </button>
                  <button onClick={() => setCurrentView('inbox')} className="aero-btn"><MessageCircle size={20} /></button>
                </>
              )}
            />
          )}

          <div className="flex-1 flex flex-col overflow-hidden relative bg-white">
            {currentView === 'home' && <HomeFeed onOpenComments={setSelectedPostComments} onViewProfile={navigateToProfile} uploadStatus={backgroundUpload} />}
            {currentView === 'discover' && <Explore currentUser={currentUser!} onOpenProfile={navigateToProfile} />}
            {currentView === 'profile' && <Profile user={currentUser} isOwn onLogout={() => {}} onEdit={() => setCurrentView('edit-profile')} onMessage={setActiveChatUser} />}
            {currentView === 'user-detail' && viewingUser && <Profile user={viewingUser} isOwn={false} onLogout={() => {}} onEdit={() => {}} onMessage={setActiveChatUser} />}
            {currentView === 'inbox' && <Messages currentUser={currentUser!} onOpenChat={setActiveChatUser} />}
            {currentView === 'edit-profile' && <EditProfile user={currentUser!} onBack={() => setCurrentView('profile')} onUpdate={setCurrentUser} />}
            {currentView === 'reels' && <Reels onViewProfile={navigateToProfile} onOpenComments={setSelectedPostComments} />}
            
            {showSettings && (
              <div className="absolute inset-0 bg-white z-[100] animate-slide-right">
                <Settings onBack={() => setShowSettings(false)} onLogout={() => signOut(auth)} onEditProfile={() => { setShowSettings(false); setCurrentView('edit-profile'); }} />
              </div>
            )}
          </div>

          {showNavbar && <AeroNav activeTab={currentView} onTabChange={(tab) => { setCurrentView(tab); setViewingUser(null); }} />}
        </div>
      )}
      {selectedPostComments && <CommentsSheet post={selectedPostComments} onClose={() => setSelectedPostComments(null)} />}
    </Layout>
  );
};

export default App;
