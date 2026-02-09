
import React, { useState, useRef } from 'react';
import { UserProfile } from '../types';

interface EditProfileProps {
  profile: UserProfile;
  onBack: () => void;
  onSave: (newProfile: UserProfile) => void;
}

const EditProfile: React.FC<EditProfileProps> = ({ profile, onBack, onSave }) => {
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!formData.name.trim()) return;
    setIsSaving(true);
    // Simulate API delay
    setTimeout(() => {
      setIsSaving(false);
      onSave(formData);
    }, 1200);
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-6 h-16 ios-blur">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">编辑资料</h1>
        <div className="size-10"></div>
      </header>

      <main className="p-8 flex flex-col items-center">
        {/* Avatar Edit */}
        <div className="relative mb-12 group">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="size-32 rounded-full border-4 border-primary/10 overflow-hidden shadow-2xl cursor-pointer relative"
          >
            <img 
              src={formData.avatar} 
              className="w-full h-full object-cover transition-opacity group-hover:opacity-80" 
              alt="Avatar Preview" 
            />
            <div className="absolute inset-0 bg-black/20 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="material-symbols-outlined text-white text-3xl">photo_camera</span>
            </div>
          </div>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 size-10 bg-primary text-white rounded-full border-4 border-white shadow-lg flex items-center justify-center active:scale-90 transition-transform"
          >
            <span className="material-symbols-outlined text-xl">add</span>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            accept="image/*" 
            className="hidden" 
            onChange={handleAvatarChange} 
          />
        </div>

        {/* Input Fields */}
        <div className="w-full space-y-8">
          <div className="space-y-2">
            <label className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em] px-1">显示昵称</label>
            <input 
              value={formData.name}
              onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
              placeholder="请输入您的昵称"
              className="w-full h-16 rounded-[24px] border-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 px-6 font-bold text-gray-900 transition-all placeholder:text-gray-200"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em] px-1">个人签名</label>
            <textarea 
              value={formData.bio}
              onChange={(e) => setFormData(p => ({ ...p, bio: e.target.value }))}
              placeholder="分享一下您的养宠心情..."
              className="w-full h-40 rounded-[32px] border-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 p-6 font-medium text-gray-700 leading-relaxed transition-all placeholder:text-gray-200 resize-none"
            />
            <p className="text-right text-[10px] text-gray-300 font-bold px-2">{formData.bio.length}/100</p>
          </div>
        </div>

        <button 
          onClick={handleSave}
          disabled={!formData.name.trim() || isSaving}
          className={`w-full mt-12 h-16 rounded-[28px] font-black text-lg flex items-center justify-center transition-all active:scale-[0.98] ${
            formData.name.trim() && !isSaving 
              ? 'bg-primary text-white shadow-xl shadow-primary/20' 
              : 'bg-gray-100 text-gray-300 shadow-none'
          }`}
        >
          {isSaving ? (
            <div className="flex items-center gap-3">
              <span className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              <span>正在保存...</span>
            </div>
          ) : '保存修改'}
        </button>
      </main>

      <div className="mt-auto p-8 text-center">
        <p className="text-[10px] text-gray-300 font-black uppercase tracking-widest leading-loose">
          公开资料将展示给救助站和其他领养人<br/>请确保信息的真实性和友善性
        </p>
      </div>
    </div>
  );
};

export default EditProfile;
