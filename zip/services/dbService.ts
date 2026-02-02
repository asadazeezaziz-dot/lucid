
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  orderBy, 
  onSnapshot, 
  where,
  limit,
  addDoc,
  serverTimestamp,
  deleteDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  increment,
  writeBatch
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { 
  ref, 
  uploadString, 
  uploadBytesResumable,
  getDownloadURL 
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';
import { db, auth, storage } from './firebase.ts';
import { User, Post, ChatMessage, Comment, Notification, Story } from '../types';

export const dbService = {
  async uploadImage(path: string, base64Data: string): Promise<string> {
    if (!auth.currentUser) throw new Error("Please log in.");
    const storageRef = ref(storage, path);
    await uploadString(storageRef, base64Data, 'data_url');
    return await getDownloadURL(storageRef);
  },

  // Enhanced video upload with progress tracking
  uploadVideoResumable(path: string, file: File, onProgress: (progress: number) => void): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!auth.currentUser) return reject("Please log in.");
      const storageRef = ref(storage, path);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on('state_changed', 
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          onProgress(progress);
        }, 
        (error) => reject(error), 
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadURL);
        }
      );
    });
  },

  // Legacy fallback for simple uploads
  async uploadVideo(path: string, file: File): Promise<string> {
    return this.uploadVideoResumable(path, file, () => {});
  },

  async updateStatus(uid: string, status: 'active' | 'offline' | 'sleep' = 'active') {
    if (!uid || !auth.currentUser || uid !== auth.currentUser.uid) return;
    try {
      const userRef = doc(db, 'users', uid);
      await updateDoc(userRef, { 
        status, 
        lastActive: serverTimestamp() 
      });
    } catch (e: any) {}
  },

  async toggleFollow(currentUid: string, targetUid: string, currentState: 'none' | 'requested' | 'following') {
    if (!currentUid || !targetUid || !auth.currentUser || currentUid !== auth.currentUser.uid) {
      throw new Error("Permission denied.");
    }
    if (currentUid === targetUid) return;
    const currentUserRef = doc(db, 'users', currentUid);
    try {
      if (currentState === 'following' || currentState === 'requested') {
        try { await deleteDoc(doc(db, 'users', currentUid, 'following', targetUid)); } catch (e) {}
        await updateDoc(currentUserRef, { 
          followingCount: increment(currentState === 'following' ? -1 : 0),
          pendingRequests: arrayRemove(targetUid) 
        });
      } else {
        await updateDoc(currentUserRef, { pendingRequests: arrayUnion(targetUid) });
        const userData = await this.getUser(currentUid);
        if (userData) {
          await addDoc(collection(db, 'notifications'), {
            toUid: targetUid,
            fromUid: currentUid,
            fromUsername: userData.username,
            fromAvatar: userData.avatar,
            type: 'follow_request',
            status: 'pending',
            read: false,
            timestamp: serverTimestamp()
          });
        }
      }
    } catch (e: any) {}
  },

  async acceptFollowRequest(notificationId: string, fromUid: string, toUid: string) {
    if (!auth.currentUser || toUid !== auth.currentUser.uid) return;
    try {
      await updateDoc(doc(db, 'notifications', notificationId), { status: 'accepted', read: true });
      await setDoc(doc(db, 'users', toUid, 'followers', fromUid), { timestamp: serverTimestamp() });
      await updateDoc(doc(db, 'users', toUid), { followersCount: increment(1) });
    } catch (e: any) {}
  },

  async finalizeFollowing(currentUid: string, targetUid: string, notificationId: string) {
    if (!auth.currentUser || currentUid !== auth.currentUser.uid) return;
    try {
      await setDoc(doc(db, 'users', currentUid, 'following', targetUid), { timestamp: serverTimestamp() });
      await updateDoc(doc(db, 'users', currentUid), {
        followingCount: increment(1),
        pendingRequests: arrayRemove(targetUid)
      });
      await updateDoc(doc(db, 'notifications', notificationId), { status: 'synced' });
    } catch (e: any) {}
  },

  async getUser(userId: string): Promise<User | null> {
    if (!userId) return null;
    try {
      const docSnap = await getDoc(doc(db, 'users', userId));
      return docSnap.exists() ? (docSnap.data() as User) : null;
    } catch (e: any) { return null; }
  },

  async createPost(postData: Partial<Post>) {
    if (!auth.currentUser) throw new Error("Please log in.");
    return await addDoc(collection(db, 'posts'), {
      ...postData,
      likes: 0,
      likedBy: [],
      comments: [],
      createdAt: serverTimestamp()
    });
  },

  listenToGlobalPosts(callback: (posts: Post[]) => void) {
    if (!auth.currentUser) return () => {};
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Post)));
    }, (err) => {
      const fallbackQ = query(collection(db, 'posts'), limit(50));
      onSnapshot(fallbackQ, (snap) => {
        const posts = snap.docs.map(d => ({ id: d.id, ...d.data() } as Post));
        callback(posts.sort((a,b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
      });
    });
  },

  listenToReels(callback: (posts: Post[]) => void) {
    if (!auth.currentUser) return () => {};
    const q = query(collection(db, 'posts'), where('type', '==', 'reel'), orderBy('createdAt', 'desc'), limit(30));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Post)));
    });
  },

  listenToStories(callback: (stories: Story[]) => void) {
    if (!auth.currentUser) return () => {};
    const q = query(collection(db, 'stories'), limit(20));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Story)));
    }, (err) => callback([]));
  },

  listenToUserPosts(userId: string, callback: (posts: Post[]) => void) {
    if (!userId || !auth.currentUser) return () => {};
    const q = query(collection(db, 'posts'), where('userId', '==', userId));
    return onSnapshot(q, (snap) => {
      const posts = snap.docs.map(d => ({ id: d.id, ...d.data() } as Post));
      posts.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      callback(posts);
    }, (err) => callback([]));
  },

  async toggleLikePost(postId: string, userId: string, isLiked: boolean) {
    if (!auth.currentUser) return;
    const postRef = doc(db, 'posts', postId);
    try {
      await updateDoc(postRef, {
        likedBy: isLiked ? arrayRemove(userId) : arrayUnion(userId),
        likes: increment(isLiked ? -1 : 1)
      });
      if (!isLiked) {
        const postSnap = await getDoc(postRef);
        const postData = postSnap.data() as Post;
        if (postData.userId !== userId) {
          const userProfile = await this.getUser(userId);
          if (userProfile) {
            await this.createNotification({
              toUid: postData.userId,
              fromUid: userId,
              fromUsername: userProfile.username,
              fromAvatar: userProfile.avatar,
              type: 'like',
              postId: postId,
              postImageUrl: postData.imageUrl,
            });
          }
        }
      }
    } catch (e: any) {}
  },

  async addCommentToPost(postId: string, comment: Comment, userProfile: User, postAuthorId: string, postImageUrl: string) {
    if (!auth.currentUser) return;
    try {
      await updateDoc(doc(db, 'posts', postId), { comments: arrayUnion(comment) });
      if (postAuthorId !== userProfile.id) {
         await this.createNotification({
           toUid: postAuthorId,
           fromUid: userProfile.id,
           fromUsername: userProfile.username,
           fromAvatar: userProfile.avatar,
           type: 'comment',
           postId: postId,
           postImageUrl: postImageUrl,
           text: comment.text
         });
      }
    } catch (e: any) {}
  },

  async deletePost(postId: string) {
    if (!auth.currentUser) return;
    try { await deleteDoc(doc(db, 'posts', postId)); } catch (e: any) {}
  },

  async isUsernameTaken(username: string): Promise<boolean> {
    const q = query(collection(db, 'users'), where('username', '==', username.toLowerCase()));
    try {
      const snap = await getDocs(q);
      return !snap.empty;
    } catch (e) { return false; }
  },

  async updateUserProfile(uid: string, data: any) {
    if (!auth.currentUser || uid !== auth.currentUser.uid) return;
    await updateDoc(doc(db, 'users', uid), data);
  },

  async createNotification(notifData: Partial<Notification>) {
    if (!auth.currentUser) return;
    try {
      await addDoc(collection(db, 'notifications'), {
        ...notifData,
        timestamp: serverTimestamp(),
        read: false
      });
    } catch (e: any) {}
  },

  async markNotifRead(id: string) {
    if (!auth.currentUser) return;
    try { await updateDoc(doc(db, 'notifications', id), { read: true }); } catch (e: any) {}
  },

  // Added missing methods for Explore, Profile, and Notifications
  async searchUsers(queryStr: string): Promise<User[]> {
    const q = query(
      collection(db, 'users'),
      where('username', '>=', queryStr.toLowerCase()),
      where('username', '<=', queryStr.toLowerCase() + '\uf8ff'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as User));
  },

  async isFollowing(currentUid: string, targetUid: string): Promise<boolean> {
    const docSnap = await getDoc(doc(db, 'users', currentUid, 'following', targetUid));
    return docSnap.exists();
  },

  async isRequested(currentUid: string, targetUid: string): Promise<boolean> {
    const user = await this.getUser(currentUid);
    return !!(user?.pendingRequests?.includes(targetUid));
  },

  listenToFriends(uid: string, callback: (friends: User[]) => void) {
    if (!uid) return () => {};
    const q = query(collection(db, 'users', uid, 'following'));
    return onSnapshot(q, async (snap) => {
      const friendIds = snap.docs.map(d => d.id);
      if (friendIds.length === 0) {
        callback([]);
        return;
      }
      const friends: User[] = [];
      for (const id of friendIds) {
        const user = await this.getUser(id);
        if (user) friends.push(user);
      }
      callback(friends);
    });
  },

  listenToNotifications(uid: string, callback: (notifs: Notification[]) => void) {
    if (!uid) return () => {};
    const q = query(
      collection(db, 'notifications'),
      where('toUid', '==', uid),
      orderBy('timestamp', 'desc')
    );
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as Notification)));
    }, (err) => callback([]));
  },

  // Added missing methods for Chat
  listenToMessages(uid1: string, uid2: string, callback: (messages: ChatMessage[]) => void) {
    const chatId = [uid1, uid2].sort().join('_');
    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('timestamp', 'asc')
    );
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(d => ({ id: d.id, ...d.data() } as ChatMessage)));
    });
  },

  async sendMessage(senderId: string, receiverId: string, messageData: Partial<ChatMessage>) {
    const chatId = [senderId, receiverId].sort().join('_');
    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      ...messageData,
      senderId,
      timestamp: serverTimestamp()
    });
  },

  // Added missing method for Comment Removal
  async removeCommentFromPost(postId: string, comment: Comment) {
    await updateDoc(doc(db, 'posts', postId), {
      comments: arrayRemove(comment)
    });
  }
};
