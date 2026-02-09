
import React from 'react';

interface AdoptionRecordsProps {
  onBack: () => void;
}

const AdoptionRecords: React.FC<AdoptionRecordsProps> = ({ onBack }) => {
  // 模拟一些已完成的领养记录数据
  const records = [
    {
      id: 'r1',
      name: '小煤球',
      image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=400',
      date: '2023-11-15',
      days: 128,
      breed: '中华田园黑猫'
    },
    {
      id: 'r2',
      name: '大白',
      image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?q=80&w=400',
      date: '2024-01-10',
      days: 72,
      breed: '萨摩耶'
    }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F6] pb-10">
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-6 h-16 ios-blur">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">领养记录</h1>
        <div className="size-10"></div>
      </header>

      <div className="px-6 py-8">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-1 rounded-full mb-3">
             <span className="material-symbols-outlined text-primary text-sm">favorite</span>
             <span className="text-[11px] font-black text-primary uppercase tracking-[0.1em]">幸福的第 {records.reduce((acc, r) => acc + r.days, 0)} 天</span>
          </div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">见证爱与成长</h2>
          <p className="text-xs text-gray-400 font-medium mt-2">在这里，每一份爱心都有了归宿</p>
        </div>

        <div className="space-y-8">
          {records.map(record => (
            <div key={record.id} className="relative group animate-in zoom-in-95 duration-500">
               <div className="aspect-[16/10] rounded-[40px] overflow-hidden shadow-2xl shadow-black/10">
                 <img src={record.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt={record.name} />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                 
                 <div className="absolute bottom-6 left-8 right-8">
                   <div className="flex items-end justify-between">
                     <div>
                       <h3 className="text-2xl font-black text-white tracking-tight">{record.name}</h3>
                       <p className="text-xs text-white/70 font-bold uppercase tracking-[0.2em] mt-1">{record.breed}</p>
                     </div>
                     <div className="text-right">
                        <p className="text-[10px] text-white/50 font-black uppercase tracking-widest mb-1">回家日期</p>
                        <p className="text-sm font-black text-primary">{record.date}</p>
                     </div>
                   </div>
                 </div>
               </div>
               
               <div className="absolute -top-3 -right-3 size-14 bg-white rounded-full flex flex-col items-center justify-center shadow-xl border-4 border-[#FBF9F6]">
                 <span className="text-[14px] font-black text-gray-900 leading-none">{record.days}</span>
                 <span className="text-[8px] font-black text-gray-400 uppercase">Days</span>
               </div>
            </div>
          ))}
        </div>
        
        <button className="w-full mt-10 h-16 rounded-[28px] bg-white border border-gray-100 shadow-sm flex items-center justify-center gap-2 active:scale-95 transition-all">
          <span className="material-symbols-outlined text-primary">add_photo_alternate</span>
          <span className="text-sm font-black text-gray-800">上传新的幸福瞬间</span>
        </button>
      </div>
    </div>
  );
};

export default AdoptionRecords;
