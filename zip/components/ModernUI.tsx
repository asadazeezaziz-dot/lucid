
import React from 'react';
import { Home, Play, PlusCircle, Search, User as UserIcon } from 'lucide-react';

export const Header: React.FC<{ title: string; actions?: React.ReactNode }> = ({ title, actions }) => (
  <div className="h-14 flex items-center justify-between px-5 bg-gradient-to-b from-white to-gray-50 backdrop-blur-xl sticky top-0 z-[60] border-b border-gray-200 shadow-sm">
    <h1 className="text-2xl font-black tracking-tighter lowercase select-none text-black drop-shadow-sm">{title}</h1>
    <div className="flex items-center gap-4">
      {actions}
    </div>
  </div>
);

export const Nav: React.FC<{ activeTab: string; onTabChange: (tab: any) => void }> = ({ activeTab, onTabChange }) => {
  const items = [
    { id: 'home', icon: Home },
    { id: 'reels', icon: Play },
    { id: 'compose', icon: PlusCircle },
    { id: 'discover', icon: Search },
    { id: 'profile', icon: UserIcon },
  ];

  return (
    <div className="h-16 flex items-center justify-around px-2 bg-gradient-to-t from-gray-50 to-white border-t border-gray-200 sticky bottom-0 z-50">
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onTabChange(item.id)}
          className={`flex flex-col items-center justify-center w-full transition-all active:scale-90 ${
            activeTab === item.id ? 'text-black scale-105' : 'text-gray-400'
          }`}
        >
          <item.icon size={28} strokeWidth={activeTab === item.id ? 2.5 : 2} className={activeTab === item.id ? 'drop-shadow-md' : ''} />
        </button>
      ))}
    </div>
  );
};

export const ModernButton: React.FC<{ 
  children: React.ReactNode; 
  onClick?: () => void; 
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
  disabled?: boolean;
}> = ({ children, onClick, variant = 'primary', className = '', disabled = false }) => {
  const base = "h-11 px-7 rounded-2xl font-bold text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-sm active:shadow-inner active:translate-y-0.5";
  const variants = {
    primary: "bg-black text-white hover:bg-gray-900 border-b-2 border-gray-800",
    secondary: "bg-gray-100 text-gray-600 hover:text-black border border-gray-200",
    ghost: "bg-transparent text-gray-400 hover:text-black shadow-none",
  };
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${variants[variant]} ${className} disabled:opacity-30`}>
      {children}
    </button>
  );
};
