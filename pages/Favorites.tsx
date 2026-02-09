
import React, { useState, useEffect } from 'react';
import { Page, Pet, PetCategory } from '../types';
import { MOCK_PETS, CATEGORIES } from '../constants';
import { petService } from '../services/petService';
import BottomNav from '../components/BottomNav';

interface FavoritesProps {
  onNavigate: (page: Page) => void;
  onSelectPet: (pet: Pet) => void;
  onBack: () => void;
  favoriteIds: string[];
  appliedPetIds: string[];
  onToggleFavorite: (petId: string) => void;
}

const Favorites: React.FC<FavoritesProps> = ({ onNavigate, onSelectPet, favoriteIds, appliedPetIds, onToggleFavorite }) => {
  const [activeCategory, setActiveCategory] = useState<PetCategory>(PetCategory.ALL);
  const [activeStatus, setActiveStatus] = useState<'pending' | 'applying'>('pending');
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [allPets, setAllPets] = useState<Pet[]>(MOCK_PETS);
  const [isLoading, setIsLoading] = useState(true);

  // 加载宠物数据
  useEffect(() => {
    const loadPets = async () => {
      try {
        const data = await petService.getPets();
        if (data.length > 0) {
          setAllPets(data);
        }
      } catch (err) {
        console.error('加载宠物数据失败:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadPets();
  }, []);

  const handleToggleFavorite = (e: React.MouseEvent, petId: string) => {
    e.stopPropagation();
    setRemovingId(petId);

    // 平滑移除动画
    setTimeout(() => {
      onToggleFavorite(petId);
      setRemovingId(null);
    }, 300);
  };

  // 核心逻辑：根据当前选中的状态标签，决定数据源
  const getDataSource = () => {
    if (activeStatus === 'pending') {
      return allPets.filter(pet => favoriteIds.includes(pet.id));
    } else {
      return allPets.filter(pet => appliedPetIds.includes(pet.id));
    }
  };

  // 进一步根据分类过滤
  const filteredPets = getDataSource().filter(pet => {
    if (activeCategory === PetCategory.ALL) return true;
    return pet.category === activeCategory;
  });

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">
      {/* 居中标题页头 */}
      <header className="flex items-center justify-center px-4 h-16 shrink-0 bg-white z-20">
        <h2 className="font-bold text-[17px] tracking-tight text-gray-900">我的关注</h2>
      </header>

      {/* 宠物分类选项 */}
      <section className="bg-white px-4 pb-4 shrink-0 overflow-x-auto hide-scrollbar">
        <div className="flex gap-3 min-w-max">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all text-sm font-bold shadow-sm border ${activeCategory === cat.id
                  ? 'bg-primary text-white border-primary shadow-primary/20'
                  : 'bg-gray-50 text-gray-500 border-gray-100 active:bg-gray-100'
                }`}
            >
              <span className="material-symbols-outlined text-lg">{cat.icon}</span>
              {cat.id}
            </button>
          ))}
        </div>
      </section>

      {/* 状态选项卡 */}
      <div className="px-8 py-3 flex gap-10 bg-white shrink-0 border-t border-gray-50/50 shadow-[0_4px_10px_-4px_rgba(0,0,0,0.02)]">
        <button
          onClick={() => setActiveStatus('pending')}
          className={`relative pb-2 text-[15px] font-bold transition-all duration-300 ${activeStatus === 'pending' ? 'text-gray-900' : 'text-gray-300'}`}
        >
          待领养
          <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full transition-all duration-300 transform origin-left ${activeStatus === 'pending' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
        </button>
        <button
          onClick={() => setActiveStatus('applying')}
          className={`relative pb-2 text-[15px] font-bold transition-all duration-300 ${activeStatus === 'applying' ? 'text-gray-900' : 'text-gray-300'}`}
        >
          申请中
          <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full transition-all duration-300 transform origin-left ${activeStatus === 'applying' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
        </button>
      </div>

      {/* 列表内容 */}
      <main className="flex-1 overflow-y-auto px-4 pt-4 pb-28 hide-scrollbar bg-[#FBF9F6]">
        {filteredPets.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 animate-in fade-in duration-300">
            {filteredPets.map(pet => (
              <div
                key={pet.id}
                className={`flex flex-col gap-2 cursor-pointer group transition-all duration-300 ${removingId === pet.id ? 'opacity-0 scale-90 translate-y-4' : 'opacity-100 scale-100'
                  }`}
                onClick={() => onSelectPet(pet)}
              >
                <div className="relative aspect-[4/5] rounded-[24px] overflow-hidden bg-gray-200 shadow-sm">
                  <img
                    src={pet.images[0]}
                    className="h-full w-full object-cover transition-transform group-hover:scale-110 duration-700"
                    alt={pet.name}
                  />
                  {activeStatus === 'pending' && (
                    <button
                      onClick={(e) => handleToggleFavorite(e, pet.id)}
                      className="absolute top-3 right-3 size-8 bg-white/90 backdrop-blur-sm rounded-full text-red-500 shadow-sm flex items-center justify-center active:scale-75 transition-all"
                    >
                      <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
                    </button>
                  )}
                  <div className="absolute bottom-3 left-3">
                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider shadow-sm ${activeStatus === 'pending' ? 'bg-primary text-white' : 'bg-secondary text-white'
                      }`}>
                      {activeStatus === 'pending' ? '待领养' : '审核中'}
                    </span>
                  </div>
                </div>
                <div className="px-1 py-0.5">
                  <h3 className="text-base font-bold text-gray-900">{pet.name}</h3>
                  <p className="text-[11px] font-medium text-gray-400 mt-0.5">
                    {pet.breed} · {pet.age} · {pet.distance}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in duration-500">
            <div className="size-20 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
              <span className="material-symbols-outlined text-gray-200 text-4xl">
                {activeStatus === 'pending' ? 'favorite_border' : 'assignment_late'}
              </span>
            </div>
            <p className="text-gray-400 font-bold">
              {activeStatus === 'pending' ? '暂无收藏的萌宠' : '暂无申请中的记录'}
            </p>
            <p className="text-gray-300 text-xs mt-1">去首页看看有没有心仪的伙伴吧</p>
          </div>
        )}
      </main>

      <BottomNav current="favorites" onNavigate={onNavigate} />
    </div>
  );
};

export default Favorites;
