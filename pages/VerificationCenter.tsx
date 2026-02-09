
import React from 'react';

interface VerificationCenterProps {
  onBack: () => void;
  isVerified: boolean;
}

const VERIFICATION_ITEMS = [
  { id: 'realname', icon: 'id_card', label: '实名认证', status: '已完成', completed: true },
  { id: 'phone', icon: 'smartphone', label: '手机号绑定', status: '已完成', completed: true },
  { id: 'housing', icon: 'home', label: '住房环境认证', status: '待审核', completed: false },
  { id: 'credit', icon: 'gavel', label: '芝麻信用/征信', status: '未绑定', completed: false },
];

const VerificationCenter: React.FC<VerificationCenterProps> = ({ onBack, isVerified }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F6] pb-10">
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-6 h-16 ios-blur">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">认证中心</h1>
        <div className="size-10"></div>
      </header>

      <main className="px-6 py-8">
        <div className="bg-gradient-to-br from-primary/20 to-primary/5 rounded-[40px] p-8 mb-8 text-center relative overflow-hidden">
          <div className="absolute -top-10 -right-10 size-40 bg-white/20 rounded-full blur-3xl"></div>
          <div className={`size-20 mx-auto rounded-full flex items-center justify-center mb-4 ${isVerified ? 'bg-primary text-white' : 'bg-gray-100 text-gray-300'} shadow-xl shadow-primary/10`}>
            <span className="material-symbols-outlined text-4xl">{isVerified ? 'verified' : 'account_circle'}</span>
          </div>
          <h2 className="text-xl font-black text-gray-900">{isVerified ? '已认证领养人' : '未完成全项认证'}</h2>
          <p className="text-xs text-gray-500 font-medium mt-2 leading-relaxed px-4">
            {isVerified ? '您的身份已由 PawsHome 官方认证，领养申请通过率提升 80%' : '完成更多认证项，让送养人更信任您'}
          </p>
        </div>

        <section className="space-y-4 mb-10">
          <div className="px-1">
             <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">认证进度</span>
          </div>
          <div className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-gray-100/50">
            {VERIFICATION_ITEMS.map((item, idx) => (
              <div key={item.id} className="flex items-center justify-between p-5 border-b border-gray-50 last:border-0 active:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`size-10 rounded-xl flex items-center justify-center ${item.completed ? 'bg-primary/10 text-primary' : 'bg-gray-50 text-gray-400'}`}>
                    <span className="material-symbols-outlined text-xl">{item.icon}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-800">{item.label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[11px] font-black uppercase tracking-widest ${item.completed ? 'text-primary' : 'text-gray-300'}`}>{item.status}</span>
                  {item.completed && <span className="material-symbols-outlined text-primary text-[16px]">check_circle</span>}
                  {!item.completed && <span className="material-symbols-outlined text-gray-300 text-[16px]">chevron_right</span>}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="px-1">
             <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">认证权益</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <BenefitCard icon="bolt" title="审核加速" desc="申请优先展示给送养人" />
            <BenefitCard icon="verified" title="官方标识" desc="主页展示专属认证图标" />
            <BenefitCard icon="local_mall" title="领养礼包" desc="领养成功获赠精选粮包" />
            <BenefitCard icon="groups" title="高端社群" desc="加入认证领养人交流群" />
          </div>
        </section>
      </main>
    </div>
  );
};

const BenefitCard: React.FC<{icon: string, title: string, desc: string}> = ({ icon, title, desc }) => (
  <div className="bg-white p-5 rounded-[28px] border border-gray-100/50 shadow-sm flex flex-col items-center text-center">
    <div className="size-10 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-3">
      <span className="material-symbols-outlined text-xl">{icon}</span>
    </div>
    <h3 className="text-sm font-black text-gray-900 mb-1">{title}</h3>
    <p className="text-[10px] text-gray-400 leading-relaxed font-medium">{desc}</p>
  </div>
);

export default VerificationCenter;
