
import React from 'react';
import { Home, Search, PlusCircle, Play, User as UserIcon } from 'lucide-react';

export const AeroHeader: React.FC<{ 
  title: string; 
  leftAction?: React.ReactNode; 
  rightAction?: React.ReactNode;
}> = ({ title, leftAction, rightAction }) => (
  <div className="aero-header h-14 flex items-center px-4 shrink-0 z-[60] sticky top-0">
    <div className="flex items-center gap-3">
      {leftAction}
      <h1 className="text-black font-black text-xl tracking-tighter lowercase select-none">{title}</h1>
    </div>
    <div className="flex-1" />
    <div className="flex items-center gap-4">
      {rightAction}
    </div>
  </div>
);

export const AeroNav: React.FC<{ activeTab: string; onTabChange: (tab: any) => void }> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'home', icon: Home },
    { id: 'reels', icon: Play },
    { id: 'compose', icon: PlusCircle },
    { id: 'discover', icon: Search },
    { id: 'profile', icon: UserIcon },
  ];

  return (
    <div className="aero-nav h-16 flex items-center justify-around px-2 shrink-0 z-50 sticky bottom-0">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id as any)}
          className={`aero-btn flex items-center justify-center w-full transition-colors ${
            activeTab === tab.id ? 'text-black' : 'text-gray-300'
          }`}
        >
          <tab.icon size={26} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
        </button>
      ))}
    </div>
  );
};
