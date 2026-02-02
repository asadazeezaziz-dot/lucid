
import React from 'react';
import { ChevronLeft, MoreVertical, Home, Search, PlusSquare, MessageCircle, User } from 'lucide-react';

export const Header: React.FC<{ 
  title: string; 
  leftAction?: React.ReactNode; 
  rightAction?: React.ReactNode;
  isTransparent?: boolean;
}> = ({ title, leftAction, rightAction, isTransparent }) => (
  <div className={`h-12 flex items-center justify-between px-3 shrink-0 z-[60] ${isTransparent ? 'bg-transparent' : 'ios-navbar'}`}>
    <div className="w-12 flex justify-start">{leftAction}</div>
    <h1 className="text-white font-bold text-lg ios-shadow-text tracking-tight truncate max-w-[200px]">{title}</h1>
    <div className="w-12 flex justify-end">{rightAction}</div>
  </div>
);

export const TabBar: React.FC<{ activeTab: string; onTabChange: (tab: any) => void }> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'reels', icon: Search, label: 'Reels' },
    { id: 'compose', icon: PlusSquare, label: 'Post' },
    { id: 'discover', icon: Search, label: 'Search' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="ios-tabbar h-14 flex items-center justify-around px-1 shrink-0 z-50">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id as any)}
          className={`flex flex-col items-center justify-center w-full transition-all ${
            activeTab === tab.id ? 'opacity-100' : 'opacity-50'
          }`}
        >
          <tab.icon size={22} color="white" strokeWidth={activeTab === tab.id ? 2.5 : 2} />
          <span className="text-[9px] text-white mt-0.5 font-bold uppercase tracking-tighter">
            {tab.label}
          </span>
        </button>
      ))}
    </div>
  );
};
