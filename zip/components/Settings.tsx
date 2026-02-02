
import React from 'react';
import { 
  ChevronLeft, LogOut, Shield, Bell, User, ChevronRight, Lock, EyeOff, Globe, 
  Monitor, Accessibility, Database, Zap, Fingerprint, Eye, Moon, Volume2, 
  Smartphone, Cpu, Activity, FlaskConical, Beaker, HardDrive, Wifi, Bluetooth
} from 'lucide-react';

interface SettingsProps {
  onBack: () => void;
  onLogout: () => void;
  onEditProfile: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onBack, onLogout, onEditProfile }) => {
  const SettingRow = ({ icon: Icon, label, onClick, danger = false, value }: any) => (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between py-3.5 group active:bg-gray-50 transition-colors"
    >
      <div className="flex items-center gap-4">
        <Icon size={16} className={danger ? 'text-red-500' : 'text-black/40'} />
        <span className={`text-[12px] font-bold tracking-tight ${danger ? 'text-red-500' : 'text-black'}`}>{label}</span>
      </div>
      <div className="flex items-center gap-2">
        {value && <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{value}</span>}
        <ChevronRight size={12} className="text-gray-100 group-hover:text-black transition-colors" />
      </div>
    </button>
  );

  return (
    <div className="flex-1 flex flex-col bg-white no-scrollbar overflow-y-auto h-full fade-in">
      <div className="px-6 pt-10 pb-20">
        <div className="flex items-center gap-4 mb-10">
          <button onClick={onBack} className="aero-btn p-1 -ml-1 text-black"><ChevronLeft size={24} /></button>
          <h2 className="text-xl font-black tracking-tighter text-black lowercase">settings</h2>
        </div>
        
        <div className="space-y-12">
          {/* Section: Account */}
          <section>
            <h3 className="text-[8px] font-black uppercase tracking-[0.3em] text-gray-300 mb-3 ml-1">Account</h3>
            <div className="divide-y divide-gray-50 border-t border-gray-50">
              <SettingRow icon={User} label="Edit Profile" onClick={onEditProfile} />
              <SettingRow icon={Fingerprint} label="Privacy Settings" value="Secure" />
              <SettingRow icon={Lock} label="Password & Security" value="Encrypted" />
              <SettingRow icon={Shield} label="Verification" value="Standard" />
            </div>
          </section>

          {/* Section: Display */}
          <section>
            <h3 className="text-[8px] font-black uppercase tracking-[0.3em] text-gray-300 mb-3 ml-1">Display</h3>
            <div className="divide-y divide-gray-50 border-t border-gray-50">
              <SettingRow icon={Monitor} label="Text Scale" value="Normal" />
              <SettingRow icon={Eye} label="Transparency" value="Enabled" />
              <SettingRow icon={Moon} label="Dark Mode" value="Auto" />
              <SettingRow icon={Zap} label="Smooth Scrolling" value="120Hz" />
            </div>
          </section>

          {/* Section: Alerts */}
          <section>
            <h3 className="text-[8px] font-black uppercase tracking-[0.3em] text-gray-300 mb-3 ml-1">Notifications</h3>
            <div className="divide-y divide-gray-50 border-t border-gray-50">
              <SettingRow icon={Bell} label="Push Notifications" />
              <SettingRow icon={Volume2} label="Sound & Haptics" value="Enabled" />
              <SettingRow icon={EyeOff} label="Muted Users" />
              <SettingRow icon={Globe} label="Language" value="English" />
            </div>
          </section>

          {/* Section: Data */}
          <section>
            <h3 className="text-[8px] font-black uppercase tracking-[0.3em] text-gray-300 mb-3 ml-1">Data & Storage</h3>
            <div className="divide-y divide-gray-50 border-t border-gray-50">
              <SettingRow icon={Smartphone} label="Device Type" value="Web Mobile" />
              <SettingRow icon={Database} label="Storage Used" value="1.2 GB" />
              <SettingRow icon={HardDrive} label="Clear Cache" onClick={() => alert("Cache cleared successfully.")} />
            </div>
          </section>

          {/* Section: Termination */}
          <section className="pt-4">
            <button 
              onClick={onLogout} 
              className="w-full h-11 bg-gray-50 text-red-500 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all border border-gray-100"
            >
              <LogOut size={14} />
              Log Out
            </button>
            <p className="text-[7px] font-black uppercase tracking-[0.5em] text-gray-100 text-center mt-10">Lucid Aero System v1.9.8</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Settings;
