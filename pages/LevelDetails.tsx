
import React from 'react';
import { UserProfile } from '../types';

interface LevelDetailsProps {
  onBack: () => void;
  profile: UserProfile;
}

const LEVELS = [
  { lv: 1, name: '初识宠友', points: 0, perks: '基础交流、收藏宠物' },
  { lv: 3, name: '爱心新星', points: 500, perks: '优先提问、专属头像框' },
  { lv: 5, name: '宠爱达人', points: 1200, perks: '全国领养地图预览、客服专线' },
  { lv: 8, name: '救助之星', points: 3000, perks: '领养保证金免缴、品牌粮优惠' },
];

const LevelDetails: React.FC<LevelDetailsProps> = ({ onBack, profile }) => {
  const progressPercent = Math.min(100, (profile.points / profile.nextLevelPoints) * 100);

  return (
    <div className="flex flex-col min-h-screen bg-white pb-10">
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-6 h-16 ios-blur">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">等级特权</h1>
        <div className="size-10"></div>
      </header>

      <main className="px-6 py-8">
        <div className="bg-secondary rounded-[40px] p-8 mb-10 text-white shadow-2xl shadow-secondary/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
             <span className="material-symbols-outlined text-[120px]">stars</span>
          </div>
          <div className="relative z-10">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60 mb-2">当前等级</p>
            <div className="flex items-baseline gap-2 mb-8">
              <span className="text-5xl font-black">LV.{profile.level}</span>
              <span className="text-sm font-bold opacity-80">{LEVELS.find(l => l.lv === profile.level)?.name}</span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-[11px] font-bold">成长值: {profile.points} / {profile.nextLevelPoints}</span>
                <span className="text-[10px] opacity-60">距离 LV.{profile.level + 1} 还差 {profile.nextLevelPoints - profile.points}</span>
              </div>
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-1000 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <section className="space-y-6">
          <div className="px-1">
             <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">等级权益地图</span>
          </div>
          <div className="relative pl-10 space-y-12 before:content-[''] before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-100">
            {LEVELS.map((item, idx) => (
              <div key={item.lv} className={`relative ${profile.level >= item.lv ? 'opacity-100' : 'opacity-40'}`}>
                {/* 节点图标 */}
                <div className={`absolute -left-10 size-10 rounded-full flex items-center justify-center border-4 border-white shadow-sm z-10 transition-colors ${profile.level >= item.lv ? 'bg-secondary text-white' : 'bg-gray-100 text-gray-400'}`}>
                  <span className="text-[10px] font-black">LV{item.lv}</span>
                </div>
                
                <div>
                  <h3 className="text-sm font-black text-gray-900 mb-1">{item.name}</h3>
                  <p className="text-xs text-gray-400 font-medium leading-relaxed">{item.perks}</p>
                  {profile.level === item.lv && (
                    <div className="mt-3 inline-flex items-center gap-1 bg-secondary/10 text-secondary px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider animate-pulse">
                      当前所在位置
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-16 p-6 rounded-[32px] bg-[#FBF9F6] border border-gray-100">
           <h4 className="text-sm font-black text-gray-800 mb-3 flex items-center gap-2">
             <span className="material-symbols-outlined text-primary text-sm">tips_and_updates</span>
             如何提升等级？
           </h4>
           <ul className="space-y-3">
             <TaskItem label="每日签到" points="+5" />
             <TaskItem label="发布领养信息" points="+50" />
             <TaskItem label="领养申请被通过" points="+200" />
             <TaskItem label="分享宠物卡片" points="+10" />
           </ul>
        </div>
      </main>
    </div>
  );
};

const TaskItem: React.FC<{label: string, points: string}> = ({ label, points }) => (
  <li className="flex justify-between items-center text-[12px] font-medium text-gray-500">
    <span>• {label}</span>
    <span className="font-black text-secondary">{points}</span>
  </li>
);

export default LevelDetails;
