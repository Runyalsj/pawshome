
import React from 'react';
import { Page } from '../types';

interface BottomNavProps {
  current: Page;
  onNavigate: (page: Page) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ current, onNavigate }) => {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border-t border-gray-100/50 px-6 py-2 flex justify-between items-center z-50 rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.04)] ios-blur">
      <button 
        onClick={() => onNavigate('home')}
        className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${current === 'home' ? 'text-primary' : 'text-gray-400'}`}
      >
        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: current === 'home' ? "'FILL' 1" : "'FILL' 0" }}>home_app_logo</span>
        <span className="text-[10px] font-bold">首页</span>
      </button>
      
      <button 
        onClick={() => onNavigate('favorites')}
        className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${current === 'favorites' ? 'text-primary' : 'text-gray-400'}`}
      >
        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: current === 'favorites' ? "'FILL' 1" : "'FILL' 0" }}>favorite</span>
        <span className="text-[10px] font-medium">收藏</span>
      </button>
      
      <div className="relative -mt-10">
        <button 
          className="size-16 rounded-full bg-primary text-white flex items-center justify-center shadow-2xl shadow-primary/40 border-[6px] border-[#FBF9F6] active:scale-95 transition-transform"
          onClick={() => onNavigate('publish')}
        >
          <span className="material-symbols-outlined text-3xl font-bold">add</span>
        </button>
      </div>
      
      <button 
        onClick={() => onNavigate('messages')}
        className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${current === 'messages' ? 'text-primary' : 'text-gray-400'}`}
      >
        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: current === 'messages' ? "'FILL' 1" : "'FILL' 0" }}>forum</span>
        <span className="text-[10px] font-medium">消息</span>
      </button>
      
      <button 
        onClick={() => onNavigate('profile')}
        className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${current === 'profile' ? 'text-primary' : 'text-gray-400'}`}
      >
        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: current === 'profile' ? "'FILL' 1" : "'FILL' 0" }}>person</span>
        <span className="text-[10px] font-medium">我的</span>
      </button>
    </nav>
  );
};

export default BottomNav;
