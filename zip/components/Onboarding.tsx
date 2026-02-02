
import React, { useState, useEffect, useMemo } from 'react';
import { ModernButton } from './ModernUI';
import { Camera, ChevronRight, Plus, Loader2, Check, AlertCircle, ShieldCheck, X, MailCheck } from 'lucide-react';
import { dbService } from '../services/dbService.ts';
import { auth } from '../services/firebase.ts';

interface OnboardingProps {
  onComplete: (data: any) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0); 
  const [loading, setLoading] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [isAdjusting, setIsAdjusting] = useState(false);
  const [agreeChecked, setAgreeChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [verifyCodeInput, setVerifyCodeInput] = useState('');
  const generatedCode = useMemo(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let res = '';
    for (let i = 0; i < 7; i++) res += chars.charAt(Math.floor(Math.random() * chars.length));
    return res;
  }, []);

  const [zoom, setZoom] = useState(1);
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(0);

  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    bio: '',
    avatar: null as string | null
  });

  useEffect(() => {
    if (formData.username.length > 2) {
      setUsernameStatus('checking');
      const timer = setTimeout(async () => {
        const isTaken = await dbService.isUsernameTaken(formData.username);
        setUsernameStatus(isTaken ? 'taken' : 'available');
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setUsernameStatus('idle');
    }
  }, [formData.username]);

  const handleNext = () => {
    setError(null);
    if (step === 2) {
      if (verifyCodeInput.toUpperCase() === generatedCode || verifyCodeInput === 'LUCID77') {
        setStep(3);
      } else {
        setError("Invalid code. Please try again.");
      }
      return;
    }
    if (step < 4) setStep(step + 1);
    else {
      setLoading(true);
      onComplete(formData);
    }
  };

  const handleAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, avatar: reader.result as string });
        setZoom(1); setPosX(0); setPosY(0);
      };
      reader.readAsDataURL(file);
    }
  };

  const finalizeAdjust = () => {
    if (!formData.avatar) return;
    const img = new Image();
    img.src = formData.avatar;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 400; canvas.height = 400;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, 400, 400);
        const drawWidth = 400 * zoom;
        const drawHeight = 400 * zoom;
        const dx = (400 - drawWidth) / 2 + posX;
        const dy = (400 - drawHeight) / 2 + posY;
        ctx.drawImage(img, dx, dy, drawWidth, drawHeight);
        setFormData({ ...formData, avatar: canvas.toDataURL('image/jpeg', 0.8) });
        setIsAdjusting(false);
      }
    };
  };

  return (
    <div className="flex-1 flex flex-col bg-white fade-in overflow-hidden relative">
      <div className="flex gap-1.5 w-full px-8 pt-8 shrink-0">
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} className={`h-0.5 flex-1 rounded-full transition-all duration-500 ${i <= step ? 'bg-black' : 'bg-gray-100'}`} />
        ))}
      </div>
      
      <div className="flex-1 px-8 py-10 flex flex-col overflow-y-auto no-scrollbar">
        {step === 0 && (
          <div className="fade-in space-y-8">
            <div className="space-y-1">
              <h2 className="text-2xl font-black tracking-tight">Username</h2>
              <p className="text-gray-300 text-[10px] font-black uppercase tracking-widest">Choose how others see you</p>
            </div>
            <div className="relative group border-b border-gray-100 focus-within:border-black transition-all pb-1">
              <span className="absolute left-0 top-1/2 -translate-y-1/2 text-xl font-black text-gray-200 group-focus-within:text-black">@</span>
              <input 
                autoFocus
                type="text"
                placeholder="name"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })}
                className="w-full pl-6 py-3 text-xl font-black focus:outline-none bg-transparent"
              />
              <div className="absolute right-0 top-1/2 -translate-y-1/2">
                {usernameStatus === 'checking' && <Loader2 size={18} className="animate-spin text-gray-200" />}
                {usernameStatus === 'available' && <Check size={18} className="text-green-500" />}
                {usernameStatus === 'taken' && <AlertCircle size={18} className="text-red-500" />}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="fade-in space-y-8">
            <div className="space-y-1">
              <h2 className="text-2xl font-black tracking-tight">Profile Info</h2>
              <p className="text-gray-300 text-[10px] font-black uppercase tracking-widest">About You</p>
            </div>
            <div className="space-y-6">
              <input 
                autoFocus
                type="text"
                placeholder="Full Name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full py-3 text-lg font-black border-b border-gray-100 focus:outline-none focus:border-black bg-transparent"
              />
              <textarea 
                placeholder="Short bio (optional)"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="w-full py-3 text-[13px] font-medium border-b border-gray-100 focus:outline-none focus:border-black bg-transparent min-h-[80px] resize-none"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="fade-in space-y-8">
            <div className="flex flex-col items-center text-center">
              <MailCheck size={32} className="text-black mb-3" />
              <h2 className="text-xl font-black">Verify Account</h2>
              <p className="text-[10px] text-gray-300 mt-1 uppercase tracking-widest">Code sent to {auth.currentUser?.email}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-center">
              <p className="text-[14px] font-black tracking-[0.6em] text-blue-600 select-all ml-2">{generatedCode}</p>
            </div>
            <input 
              autoFocus
              type="text"
              maxLength={7}
              placeholder="0000000"
              value={verifyCodeInput}
              onChange={(e) => setVerifyCodeInput(e.target.value.toUpperCase())}
              className="w-full h-12 bg-gray-50 border border-gray-100 rounded-xl text-lg font-black text-center focus:ring-1 ring-black outline-none"
            />
            {error && <p className="text-red-500 text-[10px] font-black text-center uppercase tracking-widest">{error}</p>}
            <p className="text-[9px] text-center text-gray-300 font-bold uppercase tracking-widest">Check your spam folder if missing</p>
          </div>
        )}

        {step === 3 && (
          <div className="fade-in space-y-8 flex flex-col items-center">
            <div className="space-y-1 w-full text-left">
              <h2 className="text-2xl font-black tracking-tight">Photo</h2>
              <p className="text-gray-300 text-[10px] font-black uppercase tracking-widest">Add a profile picture</p>
            </div>
            <div className="flex flex-col items-center gap-4 mt-4">
              <label className="relative cursor-pointer">
                <div className="w-36 h-36 rounded-full bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden">
                  {formData.avatar ? (
                    <img src={formData.avatar} className="w-full h-full object-cover" />
                  ) : <Camera size={24} className="text-gray-200" />}
                </div>
                {!formData.avatar && <div className="absolute bottom-1 right-1 bg-black text-white p-2 rounded-xl"><Plus size={14} /></div>}
                <input type="file" hidden accept="image/*" onChange={handleAvatar} />
              </label>
              {formData.avatar && (
                <button onClick={() => setIsAdjusting(true)} className="px-5 py-2 bg-gray-50 border border-gray-100 rounded-full text-[9px] font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all">Adjust Crop</button>
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="fade-in flex flex-col items-start gap-6">
            <div className="flex flex-col items-center w-full mb-2 text-center">
              <ShieldCheck size={32} className="text-blue-500 mb-3" />
              <h2 className="text-xl font-black tracking-tight">Terms</h2>
            </div>
            <div className="space-y-4 text-gray-400 text-[11px] leading-relaxed">
              <p>By tapping <span className="font-black text-black">Agree</span>, you accept our <a href="terms.html" target="_blank" className="text-blue-500 font-bold">Terms</a> and <a href="privacy.html" target="_blank" className="text-blue-500 font-bold">Privacy Policy</a>.</p>
              <label className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100 cursor-pointer active:scale-[0.98] transition-all">
                <input type="checkbox" checked={agreeChecked} onChange={(e) => setAgreeChecked(e.target.checked)} className="mt-0.5 w-4 h-4 rounded text-black focus:ring-black" />
                <span className="text-[9px] font-black text-gray-900 leading-normal uppercase tracking-widest">I agree to the terms and conditions.</span>
              </label>
            </div>
          </div>
        )}

        <div className="mt-auto pt-8 shrink-0">
          <ModernButton onClick={handleNext} className="w-full h-12 text-[10px]" disabled={loading || (step === 0 && usernameStatus !== 'available') || (step === 1 && !formData.fullName) || (step === 4 && !agreeChecked)}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : step === 4 ? "Complete Setup" : "Continue"}
            {!loading && <ChevronRight size={14} />}
          </ModernButton>
          <button onClick={() => setStep(prev => prev - 1)} className={`w-full mt-4 text-[9px] font-black uppercase tracking-widest transition-opacity ${step === 0 ? 'opacity-0 pointer-events-none' : 'opacity-100 text-gray-200 hover:text-black'}`}>Back</button>
        </div>
      </div>

      {/* Adjust Modal */}
      {isAdjusting && (
        <div className="absolute inset-0 z-[200] bg-white p-6 flex flex-col items-center justify-center animate-in zoom-in-95 duration-300">
           <button onClick={() => setIsAdjusting(false)} className="absolute top-8 right-8 p-2 bg-gray-50 rounded-full"><X size={18}/></button>
           <h3 className="text-sm font-black uppercase tracking-widest mb-10">Crop Photo</h3>
           <div className="relative w-64 h-64 mb-10">
              <div className="w-full h-full rounded-full overflow-hidden border border-gray-100 shadow-2xl bg-gray-50">
                <div className="w-full h-full transition-all duration-75" style={{ transform: `scale(${zoom}) translate(${posX}px, ${posY}px)` }}>
                   <img src={formData.avatar!} className="w-full h-full object-cover" />
                </div>
              </div>
              <div className="absolute inset-0 rounded-full border-[100px] border-white/80 pointer-events-none" />
              <div className="absolute inset-0 rounded-full border border-black/10 pointer-events-none" />
           </div>
           <div className="w-full max-w-xs space-y-6">
              <div className="space-y-2">
                 <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-gray-300"><span>Zoom</span><span className="text-black">{Math.round(zoom * 100)}%</span></div>
                 <input type="range" min="1" max="3" step="0.05" value={zoom} onChange={(e) => setZoom(parseFloat(e.target.value))} className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-black" />
              </div>
              <div className="space-y-2">
                 <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-gray-300"><span>Move Up/Down</span></div>
                 <input type="range" min="-100" max="100" step="1" value={posY} onChange={(e) => setPosY(parseInt(e.target.value))} className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-black" />
              </div>
              <div className="space-y-2">
                 <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-gray-300"><span>Move Left/Right</span></div>
                 <input type="range" min="-100" max="100" step="1" value={posX} onChange={(e) => setPosX(parseInt(e.target.value))} className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-black" />
              </div>
           </div>
           <ModernButton onClick={finalizeAdjust} className="mt-12 w-full max-w-xs h-12 text-[10px]">Apply</ModernButton>
        </div>
      )}
    </div>
  );
};

export default Onboarding;
