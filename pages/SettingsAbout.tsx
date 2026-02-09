
import React from 'react';

interface SettingsAboutProps {
  onBack: () => void;
}

const SettingsAbout: React.FC<SettingsAboutProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F6]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-4 h-16 ios-blur shrink-0">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">关于我们</h1>
        <div className="size-10"></div>
      </header>

      <main className="px-6 py-8 space-y-6 animate-in slide-in-from-right duration-300">
        <div className="flex flex-col items-center py-10">
          <div className="size-20 bg-primary rounded-[28px] flex items-center justify-center mb-4 shadow-xl shadow-primary/20">
            <span className="material-symbols-outlined text-white text-4xl">pets</span>
          </div>
          <h3 className="text-lg font-black text-gray-900">PawsHome 宠爱领养</h3>
          <p className="text-xs text-gray-400 mt-1 font-bold">Version 1.2.4 (Build 202403)</p>
        </div>
        
        <div className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-gray-100/50">
          <SettingItem icon="star" label="去评分" />
          <SettingItem icon="update" label="检查更新" value="已是最新版本" />
          <SettingItem icon="language" label="官方网站" value="www.pawshome.adoption" />
        </div>
      </main>
    </div>
  );
};

const SettingItem: React.FC<{ icon: string, label: string, value?: string, onClick?: () => void }> = ({ icon, label, value, onClick }) => (
  <button 
    onClick={onClick}
    className="w-full h-16 px-6 flex items-center gap-4 active:bg-gray-50/50 transition-colors border-b border-gray-50/30 last:border-0 text-left"
  >
    <div className="size-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
      <span className="material-symbols-outlined text-xl">{icon}</span>
    </div>
    <span className="text-sm font-bold text-gray-800">{label}</span>
    <div className="ml-auto flex items-center gap-2">
      {value && <span className="text-xs text-gray-300 font-medium">{value}</span>}
      <span className="material-symbols-outlined text-gray-200 text-sm">chevron_right</span>
    </div>
  </button>
);

export default SettingsAbout;
