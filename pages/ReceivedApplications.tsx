import React, { useState, useEffect } from 'react';
import { Pet } from '../types';
import { adoptionService, ApplicationWithPet } from '../services/adoptionService';

interface ReceivedApplicationsProps {
    onBack: () => void;
    onNotify?: (title: string, content: string) => void;
    onAdopt?: (petId: string) => void;
}

const ReceivedApplications: React.FC<ReceivedApplicationsProps> = ({ onBack, onNotify, onAdopt }) => {
    const [applications, setApplications] = useState<ApplicationWithPet[]>([]);
    const [selectedApp, setSelectedApp] = useState<ApplicationWithPet | null>(null);
    const [showConfirmModal, setShowConfirmModal] = useState<'approve' | 'reject' | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadApplications();
    }, []);

    const loadApplications = async () => {
        setIsLoading(true);
        try {
            const data = await adoptionService.getReceivedApplications();
            setApplications(data);
        } catch (error) {
            console.error('获取收到的申请失败:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleApprove = (app: ApplicationWithPet) => {
        setSelectedApp(app);
        setShowConfirmModal('approve');
    };

    const handleReject = (app: ApplicationWithPet) => {
        setSelectedApp(app);
        setShowConfirmModal('reject');
    };

    const confirmAction = async () => {
        if (!selectedApp || !showConfirmModal) return;

        const petName = selectedApp.pet?.name || '该宠物';
        const newStatus = showConfirmModal === 'approve' ? 'approved' : 'rejected';

        try {
            const success = await adoptionService.updateApplicationStatus(selectedApp.id, newStatus);

            if (success) {
                setApplications(prev => prev.map(app =>
                    app.id === selectedApp.id
                        ? { ...app, status: newStatus }
                        : app
                ));

                if (showConfirmModal === 'approve') {
                    onNotify?.('领养通过！', `您已同意 ${selectedApp.applicant_name} 领养「${petName}」，对方将收到通知。`);
                    if (selectedApp.pet_id) {
                        onAdopt?.(selectedApp.pet_id);
                    }
                } else {
                    onNotify?.('已拒绝申请', `您已拒绝 ${selectedApp.applicant_name} 对「${petName}」的领养申请。`);
                }
            } else {
                alert('操作失败，请重试');
            }
        } catch (error) {
            console.error('更新申请状态失败:', error);
            alert('操作失败，请重试');
        }

        setShowConfirmModal(null);
        setSelectedApp(null);
    };

    const pendingApps = applications.filter(a => a.status === 'pending');
    const processedApps = applications.filter(a => a.status !== 'pending');

    return (
        <div className="flex flex-col min-h-screen bg-[#FBF9F6]">
            <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-6 h-16 ios-blur">
                <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
                    <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
                </button>
                <h1 className="text-lg font-bold tracking-tight text-gray-900">收到的申请</h1>
                <div className="size-10"></div>
            </header>

            <main className="flex-1 px-6 py-6 space-y-6">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-32">
                        <div className="size-10 border-3 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-400 text-sm">加载中...</p>
                    </div>
                ) : (
                    <>
                        {/* 待处理申请 */}
                        {pendingApps.length > 0 && (
                            <section>
                                <h2 className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-4">
                                    待处理 ({pendingApps.length})
                                </h2>
                                <div className="space-y-4">
                                    {pendingApps.map(app => {
                                        const pet = app.pet;
                                        const applicantAvatar = (app as any).applicant?.avatar || 'https://i.pravatar.cc/150?u=default';

                                        return (
                                            <div key={app.id} className="bg-white rounded-[28px] p-5 shadow-sm">
                                                {/* 申请人信息 */}
                                                <div className="flex items-center gap-3 mb-4">
                                                    <img src={applicantAvatar} className="size-12 rounded-full object-cover" alt={app.applicant_name} />
                                                    <div className="flex-1">
                                                        <h3 className="text-sm font-bold text-gray-900">{app.applicant_name}</h3>
                                                        <p className="text-xs text-gray-400">{app.phone} · {new Date(app.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                    <span className="text-[10px] font-bold text-yellow-600 bg-yellow-50 px-2 py-1 rounded-full">待审核</span>
                                                </div>

                                                {/* 申请的宠物 */}
                                                {pet && (
                                                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-4">
                                                        <img src={pet.images[0]} className="size-14 rounded-xl object-cover" alt={pet.name} />
                                                        <div>
                                                            <p className="text-sm font-bold text-gray-900">申请领养「{pet.name}」</p>
                                                            <p className="text-xs text-gray-400">{pet.breed} · {pet.age}</p>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* 申请留言 */}
                                                <p className="text-sm text-gray-600 leading-relaxed mb-4">
                                                    "{app.experience_description || app.notes || '无留言'}"
                                                </p>

                                                {/* 操作按钮 */}
                                                <div className="flex gap-3">
                                                    <button
                                                        onClick={() => handleReject(app)}
                                                        className="flex-1 h-11 rounded-xl bg-gray-100 text-gray-600 text-sm font-bold active:scale-95 transition-transform"
                                                    >
                                                        拒绝
                                                    </button>
                                                    <button
                                                        onClick={() => handleApprove(app)}
                                                        className="flex-1 h-11 rounded-xl bg-primary text-white text-sm font-bold shadow-lg shadow-primary/20 active:scale-95 transition-transform"
                                                    >
                                                        同意领养
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        )}

                        {/* 已处理申请 */}
                        {processedApps.length > 0 && (
                            <section>
                                <h2 className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-4">
                                    已处理 ({processedApps.length})
                                </h2>
                                <div className="space-y-3">
                                    {processedApps.map(app => {
                                        const pet = app.pet;
                                        const applicantAvatar = (app as any).applicant?.avatar || 'https://i.pravatar.cc/150?u=default';

                                        return (
                                            <div key={app.id} className="bg-white rounded-2xl p-4 shadow-sm opacity-60">
                                                <div className="flex items-center gap-3">
                                                    <img src={applicantAvatar} className="size-10 rounded-full object-cover" alt={app.applicant_name} />
                                                    <div className="flex-1">
                                                        <p className="text-sm font-medium text-gray-700">
                                                            {app.applicant_name} 申请领养「{pet?.name || '未知'}」
                                                        </p>
                                                        <p className="text-xs text-gray-400">{new Date(app.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${app.status === 'approved'
                                                        ? 'text-green-600 bg-green-50'
                                                        : 'text-red-600 bg-red-50'
                                                        }`}>
                                                        {app.status === 'approved' ? '已通过' : '已拒绝'}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        )}

                        {/* 空状态 */}
                        {applications.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-32 text-center">
                                <div className="size-20 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm">
                                    <span className="material-symbols-outlined text-gray-200 text-4xl">inbox</span>
                                </div>
                                <p className="text-gray-400 font-bold">暂无领养申请</p>
                                <p className="text-gray-300 text-xs mt-1">当有人申请领养您发布的宠物时会显示在这里</p>
                            </div>
                        )}
                    </>
                )}
            </main>

            {/* 确认弹窗 */}
            {showConfirmModal && selectedApp && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-md px-8">
                    <div className="bg-white rounded-[32px] p-6 w-full max-w-sm shadow-2xl">
                        <div className={`size-16 rounded-full flex items-center justify-center mx-auto mb-4 ${showConfirmModal === 'approve' ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'
                            }`}>
                            <span className="material-symbols-outlined text-3xl">
                                {showConfirmModal === 'approve' ? 'check_circle' : 'cancel'}
                            </span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 text-center mb-2">
                            {showConfirmModal === 'approve' ? '确认同意领养？' : '确认拒绝申请？'}
                        </h3>
                        <p className="text-sm text-gray-400 text-center mb-6">
                            {showConfirmModal === 'approve'
                                ? `同意后，${selectedApp.applicant_name} 将收到通知并可以联系您安排后续事宜。`
                                : `拒绝后，${selectedApp.applicant_name} 将收到通知。`
                            }
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowConfirmModal(null)}
                                className="flex-1 h-12 rounded-2xl bg-gray-100 text-gray-600 font-bold active:scale-95 transition-transform"
                            >
                                取消
                            </button>
                            <button
                                onClick={confirmAction}
                                className={`flex-1 h-12 rounded-2xl font-bold shadow-lg active:scale-95 transition-transform ${showConfirmModal === 'approve'
                                    ? 'bg-green-500 text-white shadow-green-200'
                                    : 'bg-red-500 text-white shadow-red-200'
                                    }`}
                            >
                                {showConfirmModal === 'approve' ? '确认同意' : '确认拒绝'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReceivedApplications;
