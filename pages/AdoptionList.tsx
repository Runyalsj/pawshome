import React, { useState, useEffect } from 'react';
import { Pet } from '../types';
import { adoptionService, ApplicationWithPet } from '../services/adoptionService';

interface AdoptionListProps {
  onBack: () => void;
  // appliedPetIds prop is no longer needed
  appliedPetIds?: string[];
}

const AdoptionList: React.FC<AdoptionListProps> = ({ onBack }) => {
  const [applications, setApplications] = useState<ApplicationWithPet[]>([]);
  const [selectedApp, setSelectedApp] = useState<ApplicationWithPet | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadMyApplications();
  }, []);

  const loadMyApplications = async () => {
    setIsLoading(true);
    try {
      const data = await adoptionService.getMyApplications();
      setApplications(data);
    } catch (error) {
      console.error('获取申请记录失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 申请详情弹窗
  if (selectedApp && selectedApp.pet) {
    const { pet, status } = selectedApp;
    return (
      <div className="flex flex-col min-h-screen bg-[#FBF9F6]">
        <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-6 h-16 ios-blur">
          <button onClick={() => setSelectedApp(null)} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
            <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
          </button>
          <h1 className="text-lg font-bold tracking-tight text-gray-900">申请详情</h1>
          <div className="size-10"></div>
        </header>

        <main className="flex-1 px-6 py-6 space-y-6">
          {/* 宠物信息 */}
          <section className="bg-white rounded-[28px] p-6 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              <img src={pet.images[0]} className="size-20 rounded-2xl object-cover shadow-md" alt={pet.name} />
              <div>
                <h2 className="text-xl font-black text-gray-900">{pet.name}</h2>
                <p className="text-sm text-gray-400 mt-1">{pet.breed} · {pet.age} · {pet.gender === 'male' ? '雄性' : '雌性'}</p>
              </div>
            </div>
          </section>

          {/* 申请状态 */}
          <section className="bg-white rounded-[28px] p-6 shadow-sm">
            <h3 className="text-[11px] font-black text-gray-300 uppercase tracking-widest mb-4">申请状态</h3>
            <div className="flex items-center gap-3 mb-4">
              <div className={`size-10 rounded-full flex items-center justify-center ${status === 'approved' ? 'bg-green-100' :
                  status === 'rejected' ? 'bg-red-100' : 'bg-primary/10'
                }`}>
                <span className={`material-symbols-outlined ${status === 'approved' ? 'text-green-600' :
                    status === 'rejected' ? 'text-red-600' : 'text-primary'
                  }`}>
                  {status === 'approved' ? 'check_circle' :
                    status === 'rejected' ? 'cancel' : 'hourglass_top'}
                </span>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">
                  {status === 'approved' ? '申请已通过' :
                    status === 'rejected' ? '申请未通过' : '审核中'}
                </p>
                <p className="text-xs text-gray-400">
                  {status === 'pending' ? '预计 48 小时内反馈' :
                    status === 'approved' ? '恭喜！请尽快联系送养人' : '很遗憾，未能通过审核'}
                </p>
              </div>
            </div>

            {/* 进度步骤 */}
            <div className="space-y-3 mt-6">
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-white text-sm">check</span>
                </div>
                <span className="text-sm font-bold text-gray-900">提交申请</span>
                <span className="ml-auto text-xs text-gray-400">已完成</span>
              </div>
              <div className="flex items-center gap-3">
                <div className={`size-8 rounded-full flex items-center justify-center ${status !== 'pending' ? 'bg-primary' : 'bg-primary/20'
                  }`}>
                  <span className={`material-symbols-outlined text-sm ${status !== 'pending' ? 'text-white' : 'text-primary'
                    }`}>schedule</span>
                </div>
                <span className={`text-sm font-medium ${status !== 'pending' ? 'text-gray-900 font-bold' : 'text-gray-500'
                  }`}>资料审核</span>
                <span className={`ml-auto text-xs font-bold ${status !== 'pending' ? 'text-gray-900' : 'text-primary'
                  }`}>
                  {status === 'pending' ? '进行中' : '已完成'}
                </span>
              </div>
              {/* 更多步骤... 根据状态显示 */}
            </div>
          </section>

          {/* 救助站信息 */}
          {pet.owner && (
            <section className="bg-white rounded-[28px] p-6 shadow-sm">
              <h3 className="text-[11px] font-black text-gray-300 uppercase tracking-widest mb-4">送养人信息</h3>
              <div className="flex items-center gap-4">
                <img src={pet.owner.avatar} className="size-12 rounded-full object-cover" alt={pet.owner.name} />
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-900">{pet.owner.name}</p>
                  <p className="text-xs text-gray-400">{pet.owner.role}</p>
                </div>
                <button
                  onClick={() => alert(`即将联系 ${pet.owner.name}`)}
                  className="px-4 py-2 rounded-full bg-primary/10 text-primary text-xs font-bold active:scale-95 transition-transform"
                >
                  联系
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F6] pb-10">
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-6 h-16 ios-blur">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">领养申请进度</h1>
        <div className="size-10"></div>
      </header>

      <main className="px-6 py-6 space-y-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="size-10 border-3 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-400 text-sm">加载中...</p>
          </div>
        ) : applications.length > 0 ? (
          applications.map(app => (
            app.pet && (
              <div key={app.id} className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100/50 animate-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-4 mb-6">
                  <img src={app.pet.images[0]} className="size-16 rounded-2xl object-cover shadow-sm" alt={app.pet.name} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-black text-gray-900">{app.pet.name}</h3>
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${app.status === 'approved' ? 'text-green-600 bg-green-50' :
                          app.status === 'rejected' ? 'text-red-600 bg-red-50' : 'text-primary bg-primary/10'
                        }`}>
                        {app.status === 'approved' ? '已通过' :
                          app.status === 'rejected' ? '未通过' : '审核中'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 font-medium mt-1">{app.pet.breed}</p>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-gray-50">
                  <button
                    onClick={() => setSelectedApp(app)}
                    className="w-full h-12 rounded-[18px] bg-primary text-white text-sm font-bold shadow-lg shadow-primary/10 active:scale-95 transition-transform"
                  >
                    查看申请详情
                  </button>
                </div>
              </div>
            )
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="size-20 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm">
              <span className="material-symbols-outlined text-gray-200 text-4xl font-light">assignment</span>
            </div>
            <p className="text-gray-400 font-bold">暂无申请记录</p>
            <p className="text-gray-300 text-xs mt-1">遇到心仪的毛孩子，快去申请领养吧</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdoptionList;
