
import React, { useState, useEffect } from 'react';
import { Pet } from '../types';
import { petService } from '../services/petService';

interface MyPublishProps {
    onBack: () => void;
    onSelectPet: (pet: Pet) => void;
}

const MyPublish: React.FC<MyPublishProps> = ({ onBack, onSelectPet }) => {
    const [publishedPets, setPublishedPets] = useState<Pet[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    useEffect(() => {
        loadMyPets();
    }, []);

    const loadMyPets = async () => {
        setIsLoading(true);
        try {
            const pets = await petService.getMyPets();
            setPublishedPets(pets);
        } catch (error) {
            console.error('加载发布列表失败:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = (pet: Pet) => {
        setSelectedPet(pet);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = () => {
        if (selectedPet) {
            // TODO: 调用后端删除接口
            setPublishedPets(prev => prev.filter(p => p.id !== selectedPet.id));
            setShowDeleteConfirm(false);
            setSelectedPet(null);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#FBF9F6]">
            <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-6 h-16 ios-blur">
                <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
                    <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
                </button>
                <h1 className="text-lg font-bold tracking-tight text-gray-900">我的发布</h1>
                <div className="size-10"></div>
            </header>

            <main className="flex-1 px-6 py-6 space-y-4">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-32">
                        <div className="size-10 border-3 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-400 text-sm">加载中...</p>
                    </div>
                ) : publishedPets.length > 0 ? (
                    <>
                        {/* 统计信息 */}
                        <div className="flex gap-4 mb-4">
                            <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm text-center">
                                <p className="text-2xl font-black text-primary">{publishedPets.length}</p>
                                <p className="text-xs text-gray-400 mt-1">总发布</p>
                            </div>
                            <div className="flex-1 bg-white rounded-2xl p-4 shadow-sm text-center">
                                <p className="text-2xl font-black text-green-500">
                                    {publishedPets.length}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">进行中</p>
                            </div>
                        </div>

                        {/* 发布列表 */}
                        {publishedPets.map((pet) => (
                            <div key={pet.id} className="bg-white rounded-[28px] p-5 shadow-sm">
                                <div className="flex gap-4">
                                    <img
                                        src={pet.images[0]}
                                        className="size-24 rounded-2xl object-cover shadow-md flex-shrink-0"
                                        alt={pet.name}
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="text-lg font-black text-gray-900 truncate">{pet.name}</h3>
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                                                可领养
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-400 mb-2">{pet.breed} · {pet.age} · {pet.gender === 'male' ? '雄性' : '雌性'}</p>
                                        <p className="text-xs text-gray-500 line-clamp-2">{pet.description}</p>
                                    </div>
                                </div>

                                {/* 操作按钮 */}
                                <div className="flex gap-3 mt-4 pt-4 border-t border-gray-50">
                                    <button
                                        onClick={() => onSelectPet(pet)}
                                        className="flex-1 h-10 rounded-xl bg-primary/10 text-primary text-xs font-bold active:scale-95 transition-transform"
                                    >
                                        查看详情
                                    </button>
                                    <button
                                        onClick={() => alert('编辑功能开发中')}
                                        className="flex-1 h-10 rounded-xl bg-gray-100 text-gray-600 text-xs font-bold active:scale-95 transition-transform"
                                    >
                                        编辑
                                    </button>
                                    <button
                                        onClick={() => handleDelete(pet)}
                                        className="h-10 px-4 rounded-xl bg-red-50 text-red-500 text-xs font-bold active:scale-95 transition-transform"
                                    >
                                        下架
                                    </button>
                                </div>
                            </div>
                        ))}
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center py-32 text-center">
                        <div className="size-20 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm">
                            <span className="material-symbols-outlined text-gray-200 text-4xl">campaign</span>
                        </div>
                        <p className="text-gray-400 font-bold">暂无发布记录</p>
                        <p className="text-gray-300 text-xs mt-1 mb-6">发布宠物信息，帮助它们找到温暖的家</p>
                        <button
                            onClick={onBack}
                            className="px-6 py-3 bg-primary text-white rounded-full text-sm font-bold shadow-lg shadow-primary/20 active:scale-95 transition-transform"
                        >
                            返回
                        </button>
                    </div>
                )}
            </main>

            {/* 删除确认弹窗 */}
            {showDeleteConfirm && selectedPet && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-md px-8">
                    <div className="bg-white rounded-[32px] p-6 w-full max-w-sm shadow-2xl">
                        <div className="size-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="material-symbols-outlined text-3xl">delete</span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 text-center mb-2">确认下架</h3>
                        <p className="text-sm text-gray-400 text-center mb-6">
                            确定要下架「{selectedPet.name}」吗？<br />下架后可在回收站恢复
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="flex-1 h-12 rounded-2xl bg-gray-100 text-gray-600 font-bold active:scale-95 transition-transform"
                            >
                                取消
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="flex-1 h-12 rounded-2xl bg-red-500 text-white font-bold shadow-lg shadow-red-200 active:scale-95 transition-transform"
                            >
                                确认下架
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyPublish;
