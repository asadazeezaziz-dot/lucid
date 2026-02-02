
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth, GoogleAuthProvider } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { getStorage } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';

/**
 * Lucid Firebase Configuration
 * Note: auth/invalid-credential can occur if the API key is restricted or domain is unauthorized.
 */
const firebaseConfig = {
    apiKey: "AIzaSyA66tLyxK5xqYhYj80zljkhO7bfC9EWRsA",
    authDomain: "lucidapppro.firebaseapp.com",
    databaseURL: "https://lucidapppro-default-rtdb.firebaseio.com",
    projectId: "lucidapppro",
    storageBucket: "lucidapppro.firebasestorage.app",
    messagingSenderId: "660722032239",
    appId: "1:660722032239:web:e8b6c37627a9199822f79a",
    measurementId: "G-QX2V0YHT9C"
};

// Singleton initialization pattern
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Standard provider settings
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const db = getFirestore(app);
export const storage = getStorage(app);
