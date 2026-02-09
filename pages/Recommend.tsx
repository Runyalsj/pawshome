
import React from 'react';

interface RecommendProps {
  onBack: () => void;
}

const Recommend: React.FC<RecommendProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F6] pb-10">
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-6 h-16 ios-blur">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">推荐给好友</h1>
        <div className="size-10"></div>
      </header>

      <main className="px-8 py-10 flex flex-col items-center flex-1">
        <div className="w-full max-w-sm bg-white rounded-[48px] overflow-hidden shadow-2xl shadow-primary/10 relative animate-in zoom-in-95 duration-700">
           {/* Decorative elements */}
           <div className="absolute -top-10 -right-10 size-40 bg-primary/20 rounded-full blur-3xl"></div>
           <div className="absolute -bottom-10 -left-10 size-40 bg-secondary/10 rounded-full blur-3xl"></div>

           <div className="p-10 relative flex flex-col items-center">
              <div className="size-24 bg-primary rounded-3xl flex items-center justify-center mb-8 shadow-xl shadow-primary/20">
                <span className="material-symbols-outlined text-white text-5xl">pets</span>
              </div>
              
              <h2 className="text-2xl font-black text-gray-900 tracking-tight text-center mb-2">PawsHome 宠爱领养</h2>
              <p className="text-xs text-gray-400 font-black uppercase tracking-[0.3em] mb-10">让每一份爱都有家</p>

              {/* Simulated QR Code */}
              <div className="size-48 p-4 bg-white rounded-[32px] border-2 border-gray-50 flex items-center justify-center mb-10 shadow-sm relative group overflow-hidden">
                 <img 
                    src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://pawshome.adoption&color=FAC638" 
                    alt="QR Code" 
                    className="w-full h-full object-contain"
                 />
              </div>

              <p className="text-[13px] text-gray-500 text-center font-medium leading-relaxed px-4">
                扫描二维码或分享链接，<br/>邀请好友一起参与公益领养。
              </p>
           </div>

           <div className="bg-gray-50/50 p-6 flex flex-col gap-4">
              <div className="flex justify-center gap-6">
                 <ShareIcon icon="chat" label="微信好友" color="text-green-500" />
                 <ShareIcon icon="person" label="朋友圈" color="text-green-600" />
                 <ShareIcon icon="alternate_email" label="复制链接" color="text-blue-500" />
              </div>
           </div>
        </div>

        <div className="mt-12 text-center px-10">
           <h3 className="text-[15px] font-black text-gray-800 mb-3">领养成功奖励</h3>
           <p className="text-xs text-gray-400 leading-relaxed font-medium">
             成功推荐好友领养，双方均可获得“宠爱达人”专属勋章及合作宠物店优惠券包。
           </p>
        </div>

        <button 
           className="w-full mt-auto h-16 rounded-[28px] bg-primary text-white font-black text-lg shadow-xl shadow-primary/20 active:scale-95 transition-all"
           onClick={() => alert('链接已复制到剪贴板')}
        >
           保存并分享给好友
        </button>
      </main>
    </div>
  );
};

const ShareIcon: React.FC<{icon: string, label: string, color: string}> = ({icon, label, color}) => (
  <div className="flex flex-col items-center gap-2 cursor-pointer active:scale-90 transition-transform">
     <div className={`size-12 rounded-2xl bg-white shadow-sm flex items-center justify-center ${color} border border-white`}>
        <span className="material-symbols-outlined text-2xl">{icon}</span>
     </div>
     <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</span>
  </div>
);

export default Recommend;
