
import React, { useState } from 'react';
import { Page, UserProfile } from '../types';
import BottomNav from '../components/BottomNav';

interface ProfileProps {
  onNavigate: (page: Page) => void;
  favoriteCount: number;
  appliedCount: number;
  onLogout: () => void;
  userProfile: UserProfile;
}

const Profile: React.FC<ProfileProps> = ({ onNavigate, favoriteCount, appliedCount, onLogout, userProfile }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F6] pb-24">
      <div className="flex items-center bg-white p-4 pb-2 justify-between sticky top-0 z-10 border-b border-gray-50/50">
        <div className="w-10"></div> {/* 占位符保持标题居中 */}
        <h2 className="text-[17px] font-bold tracking-tight text-gray-900">个人中心</h2>
        <button
          onClick={() => onNavigate('settings')}
          className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors"
        >
          <span className="material-symbols-outlined text-2xl text-gray-400">settings</span>
        </button>
      </div>

      <div className="bg-white px-8 pt-8 pb-6 shadow-sm">
        <div className="flex flex-col items-center gap-5">
          <div className="relative group" onClick={() => onNavigate('edit_profile')}>
            <img
              src={userProfile.avatar}
              className="size-24 rounded-full border-4 border-primary/10 object-cover shadow-lg active:scale-95 transition-transform"
              alt="User"
            />
            <div className="absolute bottom-1 right-1 bg-primary text-white p-1 rounded-full border-2 border-white shadow-sm flex items-center justify-center">
              <span className="material-symbols-outlined text-[10px] block font-black">edit</span>
            </div>
          </div>
          <div className="text-center">
            <p className="text-2xl font-black text-gray-900 tracking-tight">{userProfile.name}</p>
            <div className="mt-3 flex items-center justify-center gap-2">
              <button
                onClick={() => onNavigate('verification_center')}
                className="flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-[12px]">verified_user</span>
                {userProfile.isVerified ? '已认证领养人' : '未认证'}
              </button>
              <button
                onClick={() => onNavigate('level_details')}
                className="flex items-center gap-1.5 bg-secondary/10 text-secondary px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-[12px]">stars</span>
                LV.{userProfile.level}
              </button>
            </div>
            <p className="text-gray-400 text-xs font-medium mt-4 leading-relaxed px-10">
              {userProfile.bio}
            </p>
          </div>
        </div>
      </div>

      {/* 社交统计数据 */}
      <div className="flex gap-4 px-6 py-6 bg-white mb-4 shadow-sm">
        <StatCard count="128" label="关注" />
        <StatCard count="1.5k" label="粉丝" />
        <StatCard count="8.2k" label="获赞" />
      </div>

      <div className="mt-2 px-6 pb-2">
        <h3 className="text-[13px] font-black text-gray-300 uppercase tracking-[0.2em] mb-3">我的管理</h3>
        <div className="flex flex-col rounded-[28px] bg-white shadow-sm border border-gray-100/50 overflow-hidden">
          <MenuItem
            onClick={() => onNavigate('adoption_list')}
            icon="description"
            label="我的领养申请"
            sub={appliedCount > 0 ? `当前有 ${appliedCount} 个申请在推进中` : "查看领养审核进度"}
            color="text-primary"
          />
          <MenuItem
            onClick={() => onNavigate('favorites')}
            icon="favorite"
            label="收藏的萌宠"
            sub={`${favoriteCount} 只心动的小动物`}
            color="text-red-500"
            fill
          />
          <MenuItem
            onClick={() => onNavigate('adoption_records')}
            icon="pets"
            label="领养记录"
            sub="见证幸福的时刻"
            color="text-orange-500"
          />
          <MenuItem
            onClick={() => onNavigate('my_publish')}
            icon="campaign"
            label="我的发布"
            sub="查看发布的宠物信息"
            color="text-purple-500"
          />
          <MenuItem
            onClick={() => onNavigate('received_applications')}
            icon="inbox"
            label="收到的申请"
            sub="查看他人的领养申请"
            color="text-blue-500"
          />
        </div>
      </div>

      <div className="mt-6 px-6">
        <h3 className="text-[13px] font-black text-gray-300 uppercase tracking-[0.2em] mb-3">更多服务</h3>
        <div className="flex flex-col rounded-[28px] bg-white shadow-sm border border-gray-100/50 overflow-hidden">
          <MenuItem
            icon="help"
            label="帮助与反馈"
            sub="遇到问题点这里"
            color="text-blue-500"
            onClick={() => onNavigate('help_feedback')}
          />
          <MenuItem
            icon="share"
            label="推荐给好友"
            sub="让更多流浪毛孩子回家"
            color="text-green-500"
            onClick={() => onNavigate('recommend')}
          />
        </div>
      </div>

      <BottomNav current="profile" onNavigate={onNavigate} />
    </div>
  );
};

const StatCard: React.FC<{ count: string, label: string }> = ({ count, label }) => (
  <div className="flex-1 flex flex-col items-center justify-center py-2 transition-transform active:scale-95 cursor-pointer">
    <p className="text-xl font-black text-gray-900 leading-none">{count}</p>
    <p className="text-[11px] font-bold text-gray-300 mt-2 uppercase tracking-widest">{label}</p>
  </div>
);

const MenuItem: React.FC<{ icon: string, label: string, sub?: string, color: string, fill?: boolean, onClick?: () => void }> = ({ icon, label, sub, color, fill, onClick }) => (
  <div
    onClick={onClick}
    className="flex items-center gap-5 px-6 py-5 border-b border-gray-50 last:border-0 active:bg-gray-50/50 cursor-pointer group transition-colors"
  >
    <div className={`flex size-11 items-center justify-center rounded-[16px] bg-gray-50 group-active:bg-white shrink-0 ${color} shadow-sm border border-white`}>
      <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: fill ? "'FILL' 1" : "" }}>{icon}</span>
    </div>
    <div className="flex-1">
      <p className="text-[15px] font-black text-gray-800 tracking-tight">{label}</p>
      {sub && <p className="text-[11px] text-gray-400 font-medium mt-0.5">{sub}</p>}
    </div>
    <span className="material-symbols-outlined text-gray-200 group-active:translate-x-1 transition-transform">chevron_right</span>
  </div>
);

export default Profile;
