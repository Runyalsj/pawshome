
import React, { useState } from 'react';
import { Owner, Pet } from '../types';
import { MOCK_PETS } from '../constants';

interface PublicProfileProps {
  owner: Owner;
  onBack: () => void;
  onSelectPet: (pet: Pet) => void;
  onChat: () => void;
}

const PublicProfile: React.FC<PublicProfileProps> = ({ owner, onBack, onSelectPet, onChat }) => {
  const [isFollowing, setIsFollowing] = useState(false);
  const postedPets = MOCK_PETS.filter(p => p.owner.name === owner.name);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <div className="relative h-48 bg-gray-100 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center blur-2xl opacity-40 scale-125" style={{ backgroundImage: `url(${owner.avatar})` }} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-white" />
        <header className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between z-10">
          <button onClick={onBack} className="size-10 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center active:scale-90 transition-all border border-white/30">
            <span className="material-symbols-outlined">arrow_back_ios_new</span>
          </button>
          <button className="size-10 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center active:scale-90 transition-all border border-white/30">
            <span className="material-symbols-outlined">more_horiz</span>
          </button>
        </header>
      </div>

      <div className="px-8 -mt-16 relative z-10 flex flex-col items-center">
        <div className="relative">
          <img src={owner.avatar} className="size-32 rounded-[40px] border-4 border-white object-cover shadow-2xl" alt={owner.name} />
          <div className="absolute -bottom-2 -right-2 bg-primary text-white size-10 rounded-2xl border-4 border-white flex items-center justify-center shadow-lg">
            <span className="material-symbols-outlined text-xl">verified</span>
          </div>
        </div>

        <div className="text-center mt-6">
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">{owner.name}</h1>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="bg-secondary/10 text-secondary px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest">{owner.role}</span>
            <span className="bg-gray-100 text-gray-400 px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest">上海 · 浦东</span>
          </div>
          <p className="text-sm text-gray-400 font-medium mt-4 leading-relaxed max-w-xs mx-auto">
            致力于为流浪动物寻找温暖的归宿，已有 2 年救助经验，成功促成 50+ 次领养。
          </p>
        </div>

        <div className="flex w-full gap-4 mt-8 px-4">
          <StatBox count={postedPets.length.toString()} label="待领养" />
          <StatBox count="52" label="已领养" />
          <StatBox count="1.2k" label="获赞" />
        </div>

        <div className="flex w-full gap-3 mt-8">
          <button onClick={() => setIsFollowing(!isFollowing)} className={`flex-1 h-14 rounded-2xl font-black text-sm transition-all shadow-lg active:scale-95 ${isFollowing ? 'bg-gray-100 text-gray-500 shadow-none' : 'bg-primary text-white shadow-primary/20'}`}>
            {isFollowing ? '已关注' : '+ 关注'}
          </button>
          <button onClick={onChat} className="flex-1 h-14 rounded-2xl bg-white border-2 border-primary/20 text-primary font-black text-sm active:scale-95 transition-all">
            私信联系
          </button>
        </div>
      </div>

      <main className="mt-12 px-6 pb-20">
        <div className="flex items-center justify-between mb-6 px-2">
          <h2 className="text-lg font-black text-gray-900">发布的萌宠</h2>
          <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">{postedPets.length} 只</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {postedPets.map(pet => (
            <div key={pet.id} className="flex flex-col gap-2 cursor-pointer group" onClick={() => onSelectPet(pet)}>
              <div className="relative aspect-[4/5] rounded-[24px] overflow-hidden bg-gray-100 shadow-sm">
                <img src={pet.images[0]} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt={pet.name} />
                <div className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-white/80 backdrop-blur-sm text-[10px] font-bold text-primary">
                  {pet.age}
                </div>
              </div>
              <div className="px-1">
                <h3 className="text-sm font-bold text-gray-900">{pet.name}</h3>
                <p className="text-[10px] text-gray-400 font-medium">{pet.breed}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

const StatBox: React.FC<{count: string, label: string}> = ({ count, label }) => (
  <div className="flex-1 flex flex-col items-center py-2">
    <span className="text-lg font-black text-gray-900 leading-none">{count}</span>
    <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mt-2">{label}</span>
  </div>
);

export default PublicProfile;
