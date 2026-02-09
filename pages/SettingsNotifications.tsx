
import React, { useState } from 'react';

interface SettingsNotificationsProps {
  onBack: () => void;
}

const SettingsNotifications: React.FC<SettingsNotificationsProps> = ({ onBack }) => {
  const [notifs, setNotifs] = useState({
    push: true,
    sms: false,
    sound: true,
    vibrate: true
  });

  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F6]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-4 h-16 ios-blur shrink-0">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">通知设置</h1>
        <div className="size-10"></div>
      </header>

      <main className="px-6 py-8 space-y-6 animate-in slide-in-from-right duration-300">
        <div className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-gray-100/50 p-2">
          <ToggleRow label="允许推送通知" active={notifs.push} onToggle={() => setNotifs(p => ({...p, push: !p.push}))} />
          <ToggleRow label="短信通知" active={notifs.sms} onToggle={() => setNotifs(p => ({...p, sms: !p.sms}))} />
          <ToggleRow label="声音" active={notifs.sound} onToggle={() => setNotifs(p => ({...p, sound: !p.sound}))} />
          <ToggleRow label="震动" active={notifs.vibrate} onToggle={() => setNotifs(p => ({...p, vibrate: !p.vibrate}))} />
        </div>
      </main>
    </div>
  );
};

const ToggleRow: React.FC<{label: string, active: boolean, onToggle: () => void}> = ({label, active, onToggle}) => (
  <div className="flex items-center justify-between h-16 px-4 border-b border-gray-50/30 last:border-0">
    <span className="text-sm font-bold text-gray-800">{label}</span>
    <button 
      onClick={onToggle}
      className={`w-11 h-6 rounded-full relative transition-all duration-300 ${active ? 'bg-primary' : 'bg-gray-200'}`}
    >
      <div className={`absolute top-0.5 size-5 bg-white rounded-full shadow-sm transition-all duration-300 ${active ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
    </button>
  </div>
);

export default SettingsNotifications;
