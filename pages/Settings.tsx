
import React, { useState } from 'react';
import { Page } from '../types';

interface SettingsProps {
  onBack: () => void;
  onLogout: () => void;
  onNavigate: (page: Page) => void;
}

const Settings: React.FC<SettingsProps> = ({ onBack, onLogout, onNavigate }) => {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [cacheSize, setCacheSize] = useState('45.2MB');
  const [darkMode, setDarkMode] = useState<'system' | 'light' | 'dark'>('system');

  const handleClearCache = () => {
    setIsClearingCache(true);
    setTimeout(() => {
      setCacheSize('0KB');
      setIsClearingCache(false);
      alert('缓存已清除');
    }, 1500);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F6]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-4 h-16 ios-blur shrink-0">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">设置</h1>
        <div className="size-10"></div>
      </header>

      <main className="px-6 py-6 flex-1 overflow-y-auto hide-scrollbar space-y-8 animate-in fade-in duration-300">
        <section className="space-y-4">
          <div className="px-1">
            <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">账号安全</span>
          </div>
          <div className="bg-white rounded-[28px] overflow-hidden shadow-sm border border-gray-100/50">
            <SettingItem icon="key" label="修改密码" onClick={() => onNavigate('settings_password')} />
            <SettingItem icon="phonelink_setup" label="手机绑定" value="138****8888" onClick={() => alert('当前已绑定手机：138****8888')} />
            <SettingItem icon="verified" label="实名信息" value="已认证" onClick={() => alert('身份已通过实名认证')} />
          </div>
        </section>

        <section className="space-y-4">
          <div className="px-1">
            <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">通用</span>
          </div>
          <div className="bg-white rounded-[28px] overflow-hidden shadow-sm border border-gray-100/50">
            <SettingItem icon="notifications" label="消息通知设置" onClick={() => onNavigate('settings_notifications')} />
            <div className="flex items-center px-6 h-16 border-b border-gray-50/30 gap-4">
              <div className="size-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400">
                <span className="material-symbols-outlined text-xl">dark_mode</span>
              </div>
              <span className="text-sm font-bold text-gray-800">深色模式</span>
              <div className="ml-auto flex bg-gray-100 p-1 rounded-full gap-1">
                {(['light', 'dark', 'system'] as const).map(m => (
                  <button
                    key={m}
                    onClick={() => setDarkMode(m)}
                    className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter transition-all ${darkMode === m ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <SettingItem
              icon="cleaning_services"
              label="清除缓存"
              value={isClearingCache ? '正在清理...' : cacheSize}
              onClick={handleClearCache}
            />
          </div>
        </section>

        <section className="space-y-4">
          <div className="px-1">
            <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">关于</span>
          </div>
          <div className="bg-white rounded-[28px] overflow-hidden shadow-sm border border-gray-100/50">
            <SettingItem icon="info" label="关于 PawsHome" value="v1.2.4" onClick={() => onNavigate('settings_about')} />
            <SettingItem icon="description" label="用户协议" onClick={() => alert('用户协议加载中...')} />
            <SettingItem icon="policy" label="隐私政策" onClick={() => alert('隐私政策加载中...')} />
          </div>
        </section>

        <div className="pt-4 pb-20">
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full h-16 rounded-[24px] bg-white border border-red-50 text-red-500 font-black text-sm active:bg-red-50 transition-colors shadow-sm"
          >
            退出当前账号
          </button>
        </div>
      </main>

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-md px-8 animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] p-8 w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-300 ios-blur">
            <div className="size-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-3xl font-bold">logout</span>
            </div>
            <h3 className="text-xl font-black text-gray-900 text-center mb-2">退出登录</h3>
            <p className="text-sm text-gray-400 text-center mb-8 leading-relaxed font-medium">
              您确定要退出当前账号吗？<br />退出后将无法接收及时的领养通知。
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setShowLogoutConfirm(false);
                  onLogout();
                }}
                className="w-full h-14 bg-red-500 text-white font-black rounded-2xl shadow-lg shadow-red-200 active:scale-95 transition-all"
              >
                确认退出
              </button>
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="w-full h-14 bg-gray-50 text-gray-500 font-black rounded-2xl active:bg-gray-100 active:scale-95 transition-all"
              >
                返回
              </button>
            </div>
          </div>
        </div>
      )}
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

export default Settings;
