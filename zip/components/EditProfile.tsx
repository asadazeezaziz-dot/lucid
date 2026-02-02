
import React, { useState } from 'react';
import { ModernButton } from './ModernUI';
import { Camera, ChevronLeft, Loader2, Check } from 'lucide-react';
import { dbService } from '../services/dbService';
import { User } from '../types';

interface EditProfileProps {
  user: User;
  onBack: () => void;
  onUpdate: (user: User) => void;
}

const EditProfile: React.FC<EditProfileProps> = ({ user, onBack, onUpdate }) => {
  const [formData, setFormData] = useState({
    fullName: user.fullName,
    bio: user.bio || '',
    avatar: user.avatar
  });
  const [loading, setLoading] = useState(false);
  const [hasNewAvatar, setHasNewAvatar] = useState(false);

  const resizeAvatar = (base64: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 400;
        canvas.height = 400;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(base64);
          return;
        }
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, 400, 400);
        
        const scale = Math.max(400 / img.width, 400 / img.height);
        const x = (400 - img.width * scale) / 2;
        const y = (400 - img.height * scale) / 2;
        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
        
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = base64;
    });
  };

  const handleAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const resized = await resizeAvatar(reader.result as string);
        setFormData({ ...formData, avatar: resized });
        setHasNewAvatar(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      let finalAvatarUrl = formData.avatar;
      
      // If a new avatar was selected, upload it to storage first
      if (hasNewAvatar && formData.avatar.startsWith('data:')) {
        const path = `avatars/${user.id}.jpg`;
        finalAvatarUrl = await dbService.uploadImage(path, formData.avatar);
      }

      const updateData = {
        fullName: formData.fullName,
        bio: formData.bio,
        avatar: finalAvatarUrl
      };

      await dbService.updateUserProfile(user.id, updateData);
      onUpdate({ ...user, ...updateData });
      onBack();
    } catch (err) {
      console.error(err);
      alert("Profile update failed. Make sure your vision signal is clear.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-white page-enter no-scrollbar overflow-y-auto">
      <div className="h-20 flex items-center px-8 border-b border-gray-50 sticky top-0 bg-white z-10">
        <button onClick={onBack} className="p-2 -ml-2 hover:bg-gray-50 rounded-xl btn-spring"><ChevronLeft size={24} /></button>
        <h2 className="ml-4 text-xl font-black tracking-tighter">Edit Identity</h2>
      </div>

      <div className="p-8 space-y-12">
        <div className="flex flex-col items-center gap-6">
          <label className="relative cursor-pointer group">
            <div className="w-32 h-32 rounded-[3rem] bg-gray-50 p-1 border border-gray-100 shadow-2xl overflow-hidden">
              <img src={formData.avatar} className="w-full h-full object-cover rounded-[2.8rem]" alt="" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-black text-white p-3 rounded-2xl shadow-xl transition-transform group-hover:scale-110">
              <Camera size={16} />
            </div>
            <input type="file" hidden accept="image/*" onChange={handleAvatar} />
          </label>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-300">Tap to change visual</p>
        </div>

        <div className="space-y-10">
          <div className="space-y-2">
            <label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">Public Name</label>
            <input 
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="w-full h-14 px-6 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-1 ring-black"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">Brief Bio</label>
            <textarea 
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full p-6 bg-gray-50 border-none rounded-2xl text-sm font-medium focus:ring-1 ring-black min-h-[140px] resize-none"
              placeholder="Tell your story..."
            />
          </div>
        </div>

        <div className="pt-8">
          <ModernButton 
            onClick={handleSave} 
            className="w-full h-16"
            disabled={loading}
          >
            {loading ? <Loader2 className="animate-spin" /> : (
              <>
                <Check size={18} />
                Save Changes
              </>
            )}
          </ModernButton>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
