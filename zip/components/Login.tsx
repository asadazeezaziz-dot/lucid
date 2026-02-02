
import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { auth, googleProvider } from '../services/firebase.ts';
import { Loader2, Key } from 'lucide-react';

interface LoginProps {
  onLogin: (user: any) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) return;
    
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      if (mode === 'signup') {
        const result = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        onLogin(result.user);
      } else {
        const result = await signInWithEmailAndPassword(auth, cleanEmail, password);
        onLogin(result.user);
      }
    } catch (err: any) {
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setError("Invalid email or password. Please try again.");
      } else if (err.code === 'auth/email-already-in-use') {
        setError("This email is already in use.");
      } else if (err.code === 'auth/weak-password') {
        setError("Password is too weak. Please use a longer one.");
      } else {
        setError("Login failed. Check your network connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError("Enter your email to reset your password.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setSuccess("Password reset email sent. Check your inbox (also check spam).");
    } catch (err: any) {
      setError("Could not send reset email. Check if the address is correct.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      onLogin(result.user);
    } catch (err: any) {
      setError(err.code === 'auth/popup-closed-by-user' ? "Login interrupted." : "Google login error.");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-white page-enter relative">
      <div className="mb-12 text-center">
        <h1 className="text-5xl font-black tracking-tighter mb-2 lowercase select-none text-black">lucid</h1>
        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em]">
          {mode === 'signup' ? 'Create Account' : 'Welcome back'}
        </p>
      </div>

      <form onSubmit={handleAuth} className="w-full max-w-xs space-y-4">
        <input 
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full h-12 px-4 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-1 ring-black transition-all outline-none"
          required
        />
        <div className="relative">
          <input 
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-12 px-4 bg-gray-50 border border-gray-100 rounded-xl text-sm focus:ring-1 ring-black transition-all outline-none"
            required={mode === 'login' || mode === 'signup'}
          />
        </div>

        {error && <p className="text-red-500 text-[11px] font-bold text-center animate-pulse">{error}</p>}
        {success && <p className="text-green-500 text-[11px] font-bold text-center">{success}</p>}
        
        <button 
          type="submit"
          disabled={loading || googleLoading}
          className="w-full h-12 bg-black text-white rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center shadow-lg shadow-black/5 disabled:opacity-50"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : mode === 'login' ? 'Sign In' : 'Join Now'}
        </button>

        {mode === 'login' && (
          <button 
            type="button" 
            onClick={handleForgotPassword}
            className="w-full text-center py-1 text-[10px] font-black text-gray-300 uppercase tracking-widest hover:text-black transition-colors"
          >
            Forgot password?
          </button>
        )}

        <div className="flex items-center gap-3 py-2">
          <div className="h-px flex-1 bg-gray-100" />
          <span className="text-[10px] font-bold text-gray-300 uppercase">or</span>
          <div className="h-px flex-1 bg-gray-100" />
        </div>

        <button 
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading || googleLoading}
          className="w-full h-12 bg-white border border-gray-100 text-black rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-gray-50 transition-all disabled:opacity-50"
        >
          {googleLoading ? <Loader2 size={18} className="animate-spin text-gray-400" /> : (
            <>
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-4 h-4" alt="Google" />
              Continue with Google
            </>
          )}
        </button>

        <div className="text-center pt-2">
          <button 
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setError(null);
              setSuccess(null);
            }}
            className="text-[11px] font-bold text-gray-400 hover:text-black transition-colors"
          >
            {mode === 'login' ? "New here? Create account" : "Have an account? Sign in"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Login;
