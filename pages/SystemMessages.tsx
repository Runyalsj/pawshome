
import React, { useState } from 'react';
import { Message, Page } from '../types';

interface SystemMessagesProps {
  messages: Message[];
  onBack: () => void;
  onMarkAsRead: (id: string) => void;
  onNavigate?: (page: Page) => void;
}

const SystemMessages: React.FC<SystemMessagesProps> = ({ messages, onBack, onMarkAsRead, onNavigate }) => {
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  const handleViewDetails = (msg: Message) => {
    if (msg.unread) {
      onMarkAsRead(msg.id);
    }
    setSelectedMessage(msg);
  };

  // 详情页面
  if (selectedMessage) {
    return (
      <div className="flex flex-col min-h-screen bg-[#FBF9F6]">
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-4 h-16 ios-blur shrink-0">
          <button onClick={() => setSelectedMessage(null)} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
            <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
          </button>
          <h1 className="text-lg font-bold tracking-tight text-gray-900">通知详情</h1>
          <div className="size-10"></div>
        </header>

        <main className="flex-1 px-6 py-6">
          <div className="bg-white rounded-[32px] p-6 shadow-sm">
            {/* 图标和标题 */}
            <div className="flex flex-col items-center mb-6">
              <div className="size-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-3xl">
                  {selectedMessage.sender.includes('成功') ? 'celebration' :
                    selectedMessage.sender.includes('申请') ? 'description' : 'campaign'}
                </span>
              </div>
              <h2 className="text-xl font-black text-gray-900 text-center">{selectedMessage.sender}</h2>
              <p className="text-xs text-gray-400 mt-1">{selectedMessage.time}</p>
            </div>

            {/* 消息内容 */}
            <div className="bg-gray-50 rounded-2xl p-5 mb-6">
              <p className="text-sm text-gray-700 leading-relaxed">{selectedMessage.lastMessage}</p>
            </div>

            {/* 相关操作 */}
            <div className="space-y-3">
              {selectedMessage.sender.includes('发布') && onNavigate && (
                <button
                  onClick={() => onNavigate('my_publish')}
                  className="w-full h-12 rounded-2xl bg-primary/10 text-primary font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform"
                >
                  <span className="material-symbols-outlined text-lg">campaign</span>
                  查看我的发布
                </button>
              )}
              {selectedMessage.sender.includes('申请') && onNavigate && (
                <button
                  onClick={() => onNavigate('adoption_list')}
                  className="w-full h-12 rounded-2xl bg-primary/10 text-primary font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform"
                >
                  <span className="material-symbols-outlined text-lg">description</span>
                  查看申请进度
                </button>
              )}
              {selectedMessage.sender.includes('领养成功') && onNavigate && (
                <>
                  <button
                    onClick={() => onNavigate('adoption_records')}
                    className="w-full h-12 rounded-2xl bg-primary text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95 transition-transform"
                  >
                    <span className="material-symbols-outlined text-lg">pets</span>
                    查看领养记录
                  </button>
                </>
              )}
              <button
                onClick={() => setSelectedMessage(null)}
                className="w-full h-12 rounded-2xl bg-gray-100 text-gray-600 font-bold text-sm active:scale-95 transition-transform"
              >
                返回列表
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F6]">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-4 h-16 ios-blur shrink-0">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">系统通知</h1>
        <div className="size-10"></div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.length > 0 ? (
          messages.map((msg) => (
            <div
              key={msg.id}
              onClick={() => handleViewDetails(msg)}
              className="bg-white rounded-[28px] p-5 shadow-sm border border-gray-100/50 animate-in slide-in-from-bottom-2 duration-300 relative group cursor-pointer active:scale-[0.98] transition-transform"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg">campaign</span>
                  </div>
                  <h3 className="text-sm font-black text-gray-900">{msg.sender}</h3>
                  {msg.unread && (
                    <span className="size-2 bg-unread-orange rounded-full"></span>
                  )}
                </div>
                <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">{msg.time}</span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed font-medium line-clamp-2">
                {msg.lastMessage}
              </p>

              <div className="mt-4 pt-4 border-t border-gray-50 flex justify-end">
                <span className="text-[11px] font-black text-primary uppercase tracking-widest flex items-center gap-1">
                  查看详情
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-32 opacity-20">
            <span className="material-symbols-outlined text-6xl mb-4">notifications_off</span>
            <p className="font-black text-sm uppercase tracking-widest">暂无通知</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default SystemMessages;
