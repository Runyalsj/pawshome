
import React from 'react';

interface SettingsPasswordProps {
  onBack: () => void;
}

const SettingsPassword: React.FC<SettingsPasswordProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F6]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-4 h-16 ios-blur shrink-0">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">修改密码</h1>
        <div className="size-10"></div>
      </header>

      <main className="px-6 py-8 space-y-6 animate-in slide-in-from-right duration-300">
        <div className="space-y-4">
          <SettingsInput label="原密码" type="password" placeholder="请输入当前密码" />
          <SettingsInput label="新密码" type="password" placeholder="请输入8-16位新密码" />
          <SettingsInput label="确认新密码" type="password" placeholder="请再次输入新密码" />
          
          <button 
            onClick={() => { alert('密码修改成功'); onBack(); }}
            className="w-full h-14 bg-primary text-white font-black rounded-2xl shadow-lg shadow-primary/20 mt-4 active:scale-95 transition-all"
          >
            保存修改
          </button>
        </div>
      </main>
    </div>
  );
};

const SettingsInput: React.FC<{label: string, type: string, placeholder: string}> = ({label, type, placeholder}) => (
  <div className="space-y-1.5">
    <label className="text-[11px] font-black text-gray-300 uppercase tracking-widest px-1">{label}</label>
    <input 
      type={type} 
      placeholder={placeholder}
      className="w-full h-14 bg-white rounded-2xl border-none shadow-sm ring-1 ring-gray-100 focus:ring-2 focus:ring-primary/20 px-4 text-sm font-medium"
    />
  </div>
);

export default SettingsPassword;
