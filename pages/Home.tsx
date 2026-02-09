
import React, { useState, useEffect } from 'react';
import { Page, Pet, PetCategory } from '../types';
import { MOCK_PETS, CATEGORIES } from '../constants';
import { petService } from '../services/petService';
import BottomNav from '../components/BottomNav';

interface HomeProps {
  onSelectPet: (pet: Pet) => void;
  onNavigate: (page: Page) => void;
  favoriteIds: string[];
  onToggleFavorite: (petId: string) => void;
  unreadCount: number;
  userAvatar: string;
}

const POPULAR_CITIES = ['上海', '北京', '广州', '深圳', '杭州', '成都', '武汉', '南京', '西安', '苏州'];

const Home: React.FC<HomeProps> = ({ onSelectPet, onNavigate, favoriteIds, onToggleFavorite, unreadCount, userAvatar }) => {
  const [activeCategory, setActiveCategory] = useState<PetCategory>(PetCategory.ALL);
  const [currentCity, setCurrentCity] = useState('上海');
  const [isCitySelectorOpen, setIsCitySelectorOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // 宠物数据状态
  const [pets, setPets] = useState<Pet[]>(MOCK_PETS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // 加载宠物数据
  useEffect(() => {
    loadPets();
  }, [activeCategory]);

  const loadPets = async () => {
    setIsLoading(true);
    setError('');

    try {
      const categoryValue = activeCategory === PetCategory.ALL ? undefined : activeCategory as any;
      const data = await petService.getPets(categoryValue);

      // 如果数据库没有数据，使用 mock 数据
      if (data.length === 0) {
        setPets(activeCategory === PetCategory.ALL
          ? MOCK_PETS
          : MOCK_PETS.filter(p => p.category === activeCategory));
      } else {
        setPets(data);
      }
    } catch (err) {
      console.error('加载宠物数据失败:', err);
      // 失败时使用 mock 数据
      setPets(activeCategory === PetCategory.ALL
        ? MOCK_PETS
        : MOCK_PETS.filter(p => p.category === activeCategory));
    } finally {
      setIsLoading(false);
    }
  };

  // 搜索处理
  const handleSearch = async (query: string) => {
    setSearchQuery(query);

    if (!query.trim()) {
      loadPets();
      return;
    }

    setIsSearching(true);
    try {
      // 尝试从数据库搜索
      const data = await petService.searchPets(query);

      if (data.length > 0) {
        setPets(data);
      } else {
        // 本地过滤 mock 数据
        const filtered = MOCK_PETS.filter(pet =>
          pet.name.toLowerCase().includes(query.toLowerCase()) ||
          pet.breed.toLowerCase().includes(query.toLowerCase()) ||
          pet.description.toLowerCase().includes(query.toLowerCase()) ||
          pet.characteristics.some(c => c.toLowerCase().includes(query.toLowerCase()))
        );
        setPets(filtered);
      }
    } catch (err) {
      console.error('搜索失败:', err);
      // 本地过滤
      const filtered = MOCK_PETS.filter(pet =>
        pet.name.toLowerCase().includes(query.toLowerCase()) ||
        pet.breed.toLowerCase().includes(query.toLowerCase()) ||
        pet.description.toLowerCase().includes(query.toLowerCase())
      );
      setPets(filtered);
    } finally {
      setIsSearching(false);
    }
  };

  const handleLocate = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setTimeout(() => {
            setCurrentCity('上海 (自动定位)');
            setIsLocating(false);
            setIsCitySelectorOpen(false);
          }, 1500);
        },
        (error) => {
          console.error("Geolocation error:", error);
          alert("无法获取您的位置，请手动选择。");
          setIsLocating(false);
        }
      );
    } else {
      alert("您的浏览器不支持定位。");
      setIsLocating(false);
    }
  };

  const selectCity = (city: string) => {
    setCurrentCity(city);
    setIsCitySelectorOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background-light pb-24 overflow-y-auto relative">
      <header className="sticky top-0 z-40 bg-background-light/80 backdrop-blur-md px-4 pt-6 pb-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCitySelectorOpen(true)}
              className="flex items-center gap-2 bg-white py-1.5 px-3 rounded-full shadow-sm border border-gray-100 active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-primary text-xl">location_on</span>
              <div className="flex flex-col items-start leading-tight">
                <span className="text-[10px] text-secondary font-medium uppercase tracking-tighter">当前城市</span>
                <div className="flex items-center gap-0.5">
                  <span className="text-sm font-bold">{currentCity}</span>
                  <span className="material-symbols-outlined text-sm text-gray-400">expand_more</span>
                </div>
              </div>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('messages')}
              className="relative p-2 rounded-full bg-white shadow-sm border border-gray-50 active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-2xl">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute top-2.5 right-2.5 size-2 bg-primary rounded-full ring-2 ring-white"></span>
              )}
            </button>
            <div
              className="size-10 overflow-hidden rounded-full border-2 border-primary/20 bg-cover bg-center shrink-0 cursor-pointer"
              style={{ backgroundImage: `url(${userAvatar})` }}
              onClick={() => onNavigate('profile')}
            />
          </div>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-xl">search</span>
            <input
              className="w-full h-12 pl-10 pr-10 rounded-xl border-none bg-white shadow-sm text-sm focus:ring-2 focus:ring-primary/50 placeholder:text-secondary/60"
              placeholder="搜索品种、性格或颜色..."
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => handleSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 size-5 rounded-full bg-gray-200 flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-gray-500 text-sm">close</span>
              </button>
            )}
            {isSearching && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 size-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            )}
          </div>
          <button className="size-12 rounded-xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20 active:scale-95 transition-transform">
            <span className="material-symbols-outlined">tune</span>
          </button>
        </div>
      </header>

      <section className="mt-4 px-4 overflow-x-auto hide-scrollbar">
        <div className="flex gap-3 min-w-max pb-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full transition-all text-sm font-semibold shadow-sm ${activeCategory === cat.id
                ? 'bg-primary text-white shadow-md'
                : 'bg-white text-[#111813] border border-transparent hover:border-primary/30'
                }`}
            >
              <span className="material-symbols-outlined text-lg">{cat.icon}</span>
              {cat.id}
            </button>
          ))}
        </div>
      </section>

      <main className="flex-1 px-4 py-4">
        <div className="flex items-center justify-between mb-4 px-1">
          <h2 className="text-xl font-bold">
            {searchQuery ? `搜索结果 (${pets.length})` : '待领养伙伴'}
          </h2>
          {searchQuery ? (
            <button
              onClick={() => handleSearch('')}
              className="text-primary text-sm font-semibold"
            >
              清除搜索
            </button>
          ) : (
            <button className="text-primary text-sm font-semibold">查看更多</button>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <span className="size-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        )}

        {/* Pet Grid */}
        {!isLoading && (
          <div className="grid grid-cols-2 gap-4">
            {pets.map(pet => {
              const isFavorited = favoriteIds.includes(pet.id);
              return (
                <div
                  key={pet.id}
                  className="group flex flex-col gap-2 cursor-pointer"
                  onClick={() => onSelectPet(pet)}
                >
                  <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden shadow-sm bg-gray-200">
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                      style={{ backgroundImage: `url(${pet.images[0]})` }}
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(pet.id);
                      }}
                      className={`absolute top-3 right-3 size-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center active:scale-90 transition-all ${isFavorited ? 'text-red-500' : 'text-gray-400'}`}
                    >
                      <span className="material-symbols-outlined text-lg leading-none" style={{ fontVariationSettings: isFavorited ? "'FILL' 1" : "'FILL' 0" }}>favorite</span>
                    </button>
                    {pet.isNew && (
                      <div className="absolute bottom-3 left-3 px-2 py-1 rounded-lg bg-primary/90 text-white text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                        新发布
                      </div>
                    )}
                  </div>
                  <div className="px-1">
                    <div className="flex justify-between items-center">
                      <h3 className="font-bold text-base">{pet.name}</h3>
                      <span className="text-xs text-secondary font-medium flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-sm">location_on</span> {pet.distance}
                      </span>
                    </div>
                    <p className="text-xs text-secondary">{pet.breed} · {pet.age} · {pet.gender === 'male' ? '雄性' : '雌性'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && pets.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <span className="material-symbols-outlined text-6xl mb-4">pets</span>
            <p className="font-medium">暂无宠物信息</p>
          </div>
        )}
      </main>

      {/* City Selector Modal */}
      {isCitySelectorOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white animate-in slide-in-from-bottom duration-300">
          <header className="flex items-center justify-between p-4 border-b border-gray-100">
            <button
              onClick={() => setIsCitySelectorOpen(false)}
              className="size-10 flex items-center justify-center rounded-full active:bg-gray-100 transition-colors"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <h2 className="text-lg font-bold">选择城市</h2>
            <div className="size-10"></div>
          </header>

          <div className="p-4 space-y-6 overflow-y-auto flex-1">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">search</span>
              <input
                type="text"
                placeholder="搜索城市..."
                className="w-full h-12 pl-10 pr-4 rounded-xl border-none bg-gray-100 focus:ring-2 focus:ring-primary/50 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <section>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">当前定位</h3>
              <div className="flex items-center justify-between bg-gray-50 p-4 rounded-2xl">
                <div className="flex items-center gap-2 text-gray-800 font-bold">
                  <span className="material-symbols-outlined text-primary">location_on</span>
                  {currentCity}
                </div>
                <button
                  onClick={handleLocate}
                  disabled={isLocating}
                  className="text-primary text-sm font-bold flex items-center gap-1 active:scale-95 transition-transform disabled:opacity-50"
                >
                  <span className={`material-symbols-outlined text-sm ${isLocating ? 'animate-spin' : ''}`}>sync</span>
                  重新定位
                </button>
              </div>
            </section>

            <section>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">热门城市</h3>
              <div className="grid grid-cols-3 gap-3">
                {POPULAR_CITIES.filter(city => city.includes(searchQuery)).map(city => (
                  <button
                    key={city}
                    onClick={() => selectCity(city)}
                    className={`h-11 rounded-xl font-medium text-sm transition-all border ${currentCity.startsWith(city)
                      ? 'bg-primary/10 border-primary text-primary shadow-sm shadow-primary/10'
                      : 'bg-white border-gray-100 text-gray-600 active:border-primary/50'
                      }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      <BottomNav current="home" onNavigate={onNavigate} />
    </div>
  );
};

export default Home;
