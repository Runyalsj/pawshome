
import React, { useState, useRef, useEffect } from 'react';
import { Pet } from '../types';

interface PetDetailsProps {
  pet: Pet;
  onBack: () => void;
  onApply: () => void;
  onViewOwner: () => void;
  onChat: () => void;
  isFavorited: boolean;
  onToggleFavorite: () => void;
}

const PetDetails: React.FC<PetDetailsProps> = ({ pet, onBack, onApply, onViewOwner, onChat, isFavorited, onToggleFavorite }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [activePreviewIndex, setActivePreviewIndex] = useState(0);
  
  const previewScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (previewIndex !== null) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => {
        if (previewScrollRef.current) {
          const container = previewScrollRef.current;
          const width = container.offsetWidth;
          container.scrollTo({ left: width * previewIndex, behavior: 'auto' });
          setActivePreviewIndex(previewIndex);
        }
      }, 0);
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [previewIndex]);

  const handleMainScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollLeft = e.currentTarget.scrollLeft;
    const width = e.currentTarget.offsetWidth;
    const index = Math.round(scrollLeft / width);
    setActiveImageIndex(index);
  };

  const handlePreviewScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollLeft = e.currentTarget.scrollLeft;
    const width = e.currentTarget.offsetWidth;
    const index = Math.round(scrollLeft / width);
    setActivePreviewIndex(index);
  };

  return (
    <div className="relative flex flex-col min-h-screen bg-white overflow-x-hidden">
      <div className="fixed top-0 z-[60] flex w-full max-w-[480px] items-center justify-between bg-white/80 backdrop-blur-md p-4">
        <button onClick={onBack} className="flex size-10 items-center justify-center rounded-full bg-white shadow-sm border border-gray-100 active:scale-95">
          <span className="material-symbols-outlined text-gray-800">arrow_back_ios_new</span>
        </button>
        <h2 className="text-gray-900 text-lg font-bold">宠物详情</h2>
        <div className="flex gap-2">
          <button className="flex size-10 items-center justify-center rounded-full bg-white shadow-sm border border-gray-100">
            <span className="material-symbols-outlined text-gray-800">share</span>
          </button>
          <button onClick={onToggleFavorite} className={`flex size-10 items-center justify-center rounded-full bg-white shadow-sm border border-gray-100 transition-colors ${isFavorited ? 'text-red-500' : 'text-gray-400'}`}>
            <span className="material-symbols-outlined" style={{ fontVariationSettings: isFavorited ? "'FILL' 1" : "'FILL' 0" }}>favorite</span>
          </button>
        </div>
      </div>

      <div className="mt-16 relative w-full aspect-[4/5] overflow-hidden bg-gray-100">
        <div className="flex h-full w-full overflow-x-auto snap-x snap-mandatory hide-scrollbar" onScroll={handleMainScroll}>
          {pet.images.map((img, idx) => (
            <div key={idx} className="h-full w-full flex-shrink-0 snap-center cursor-zoom-in" onClick={() => setPreviewIndex(idx)}>
              <img src={img} alt={`${pet.name}-${idx}`} className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
        {pet.images.length > 1 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {pet.images.map((_, idx) => (
              <div key={idx} className={`h-1.5 rounded-full transition-all duration-300 ${activeImageIndex === idx ? 'w-5 bg-primary' : 'w-1.5 bg-white/60'}`}></div>
            ))}
          </div>
        )}
      </div>

      <div className="relative -mt-6 rounded-t-[32px] bg-white px-6 pt-8 pb-32 shadow-2xl z-20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">{pet.name}</h1>
            <div className="flex items-center gap-2 text-gray-500">
              <span className="material-symbols-outlined text-sm">location_on</span>
              <span className="text-sm font-medium">{pet.location}</span>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <div className={`flex h-10 w-10 items-center justify-center rounded-full ${pet.gender === 'male' ? 'bg-blue-100 text-blue-600' : 'bg-pink-100 text-pink-600'}`}>
              <span className="material-symbols-outlined text-lg">{pet.gender === 'male' ? 'male' : 'female'}</span>
            </div>
            <span className="text-xs font-semibold text-gray-400 mt-1 tracking-wider uppercase">{pet.gender === 'male' ? '雄性' : '雌性'}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-8">
          <DetailStat label="年龄" value={pet.age} />
          <DetailStat label="品种" value={pet.breed} />
          <DetailStat label="体重" value={pet.weight || '未知'} />
        </div>

        <div className="mb-8">
          <h3 className="text-lg font-bold mb-3">性格特质</h3>
          <div className="flex flex-wrap gap-2">
            {pet.characteristics.map(c => (
              <div key={c} className="flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-2 text-primary">
                <span className="material-symbols-outlined text-sm">bolt</span>
                <span className="text-sm font-bold">{c}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-8 rounded-[28px] border border-gray-100 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-bold mb-4">健康状况</h3>
          <div className="space-y-4">
            <HealthItem icon="vaccines" label="疫苗接种" status={pet.health.vaccinated ? "已接种" : "未接种"} ok={pet.health.vaccinated} />
            <HealthItem icon="content_cut" label="绝育情况" status={pet.health.neutered ? "已绝育" : "未绝育"} ok={pet.health.neutered} />
            <HealthItem icon="id_card" label="芯片植入" status={pet.health.chipped ? "已植入" : "未植入"} ok={pet.health.chipped} />
          </div>
        </div>

        <div className="mb-8 flex items-center justify-between bg-gray-50 p-4 rounded-2xl">
          <div className="flex items-center gap-3">
            <img src={pet.owner.avatar} className="h-12 w-12 rounded-full object-cover shadow-sm border border-white" alt={pet.owner.name} />
            <div>
              <p className="text-sm font-bold">{pet.owner.name}</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{pet.owner.role}</p>
            </div>
          </div>
          <button onClick={onViewOwner} className="rounded-full bg-white px-5 py-2 text-xs font-bold shadow-sm border border-gray-100 active:bg-gray-50 transition-colors">
            查看主页
          </button>
        </div>

        <div className="mb-8">
          <h3 className="text-lg font-bold mb-3">{pet.name}的故事</h3>
          <p className="text-sm leading-relaxed text-gray-600 font-medium">{pet.description}</p>
        </div>
      </div>

      <div className="fixed bottom-0 z-[60] flex w-full max-w-[480px] items-center gap-4 bg-white/90 backdrop-blur-lg px-6 py-4 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] ios-blur">
        <button onClick={onChat} className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gray-50 text-gray-600 active:scale-95 transition-transform border border-gray-100">
          <span className="material-symbols-outlined">chat_bubble</span>
        </button>
        <button onClick={onApply} className="flex h-14 flex-1 items-center justify-center rounded-2xl bg-primary text-white text-base font-black tracking-widest shadow-xl shadow-primary/30 hover:opacity-95 active:scale-[0.98] transition-all">
          立即申请领养
        </button>
      </div>

      {previewIndex !== null && (
        <div className="fixed inset-0 z-[100] bg-black animate-in fade-in duration-300 flex flex-col">
          <div className="absolute top-0 left-0 right-0 z-[110] flex items-center justify-between p-6 pt-12">
            <div className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-bold">
              {activePreviewIndex + 1} / {pet.images.length}
            </div>
            <button onClick={() => setPreviewIndex(null)} className="text-white bg-white/10 backdrop-blur-md size-10 rounded-full flex items-center justify-center active:scale-90 transition-transform">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
          <div ref={previewScrollRef} onScroll={handlePreviewScroll} className="flex-1 flex overflow-x-auto snap-x snap-mandatory hide-scrollbar">
            {pet.images.map((img, idx) => (
              <div key={`preview-${idx}`} className="h-full w-full flex-shrink-0 snap-center flex items-center justify-center">
                <img src={img} className="max-w-full max-h-full object-contain pointer-events-none select-none" alt={`Preview ${idx}`} />
              </div>
            ))}
          </div>
          <div className="absolute bottom-10 left-0 right-0 flex justify-center z-[110]">
             <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest">左右滑动切换</p>
          </div>
        </div>
      )}
    </div>
  );
};

const DetailStat: React.FC<{label: string, value: string}> = ({label, value}) => (
  <div className="flex flex-col items-center justify-center rounded-2xl bg-gray-50 p-4 border border-gray-50">
    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">{label}</span>
    <span className="text-sm font-black text-gray-900">{value}</span>
  </div>
);

const HealthItem: React.FC<{icon: string, label: string, status: string, ok: boolean}> = ({icon, label, status, ok}) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className={`size-8 rounded-lg flex items-center justify-center ${ok ? 'bg-primary/10 text-primary' : 'bg-gray-50 text-gray-400'}`}>
        <span className="material-symbols-outlined text-lg">{icon}</span>
      </div>
      <span className="text-sm font-bold text-gray-700">{label}</span>
    </div>
    <span className={`text-[13px] font-black flex items-center gap-1.5 ${ok ? 'text-primary' : 'text-gray-400'}`}>
      {status} {ok && <span className="material-symbols-outlined text-sm font-black">check_circle</span>}
    </span>
  </div>
);

export default PetDetails;
