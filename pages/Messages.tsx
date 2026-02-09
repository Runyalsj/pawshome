
import React from 'react';
import { Page, Message } from '../types';
import BottomNav from '../components/BottomNav';

interface MessagesProps {
  onNavigate: (page: Page) => void;
  messages: Message[];
  systemMessages: Message[];
  onOpenChat: (msg: Message) => void;
  onMarkAsRead: (id: string) => void;
  onClearAllUnread: () => void;
  onOpenSystemMessages: () => void;
}

const Messages: React.FC<MessagesProps> = ({ 
  onNavigate, 
  messages, 
  systemMessages, 
  onOpenChat, 
  onMarkAsRead, 
  onClearAllUnread, 
  onOpenSystemMessages 
}) => {
  const latestSystemMsg = systemMessages[0];
  const systemUnreadCount = systemMessages.filter(m => m.unread).length;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pb-24">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-4 h-16">
        <div className="w-10"></div> {/* Placeholder for left side balance */}
        <h1 className="text-lg font-bold">消息中心</h1>
        <button 
          onClick={onClearAllUnread}
          className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors text-gray-400 hover:text-primary"
          title="清除所有未读"
        >
          <span className="material-symbols-outlined text-2xl">done_all</span>
        </button>
      </header>

      <main className="flex flex-col">
        {/* System Message Entry - Always first */}
        <div 
          onClick={onOpenSystemMessages}
          className="flex items-center gap-4 bg-white px-4 py-4 border-b border-gray-100 active:bg-gray-50 transition-colors cursor-pointer group"
        >
          <div className="relative shrink-0">
            <div className="size-14 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined text-3xl">notifications_active</span>
            </div>
            {systemUnreadCount > 0 && (
              <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-unread-orange rounded-full border-2 border-white flex items-center justify-center text-[10px] text-white font-black">
                {systemUnreadCount > 99 ? '99+' : systemUnreadCount}
              </div>
            )}
          </div>
          <div className="flex flex-col flex-1 min-w-0">
            <div className="flex justify-between items-baseline mb-1">
              <p className="text-base font-black text-gray-900 truncate tracking-tight">
                系统通知
              </p>
              <p className="text-[10px] font-bold ml-2 whitespace-nowrap tracking-widest uppercase text-gray-300">
                {latestSystemMsg?.time || ''}
              </p>
            </div>
            <p className="text-sm line-clamp-1 leading-snug text-gray-400 font-medium">
              {latestSystemMsg?.lastMessage || '暂无系统通知'}
            </p>
          </div>
          <span className="material-symbols-outlined text-gray-200 group-active:translate-x-1 transition-transform">chevron_right</span>
        </div>

        {/* Regular Chats */}
        {messages.length > 0 ? (
          messages.map(msg => (
            <div 
              key={msg.id} 
              onClick={() => {
                onMarkAsRead(msg.id);
                onOpenChat(msg);
              }}
              className="flex items-center gap-4 bg-white px-4 py-4 border-b border-gray-50 active:bg-gray-50 transition-colors cursor-pointer group"
            >
              <div className="relative shrink-0">
                <img src={msg.avatar} className="size-14 rounded-2xl border border-gray-100 object-cover shadow-sm" alt={msg.sender} />
                {msg.unread && (
                  <div className="absolute -top-1 -right-1 size-4 bg-unread-orange rounded-full border-2 border-white"></div>
                )}
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                  <p className={`text-base font-black ${msg.unread ? 'text-gray-900' : 'text-gray-500'} truncate tracking-tight`}>
                    {msg.sender}
                  </p>
                  <p className={`text-[10px] font-bold ml-2 whitespace-nowrap tracking-widest uppercase ${msg.unread ? 'text-unread-orange' : 'text-gray-300'}`}>
                    {msg.time}
                  </p>
                </div>
                <p className={`text-sm line-clamp-1 leading-snug ${msg.unread ? 'font-bold text-gray-700' : 'text-gray-400 font-medium'}`}>
                  {msg.lastMessage}
                </p>
              </div>
              <span className="material-symbols-outlined text-gray-100 group-hover:text-gray-200 transition-colors">chevron_right</span>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-32 opacity-10">
            <span className="material-symbols-outlined text-6xl mb-4">chat</span>
            <p className="font-black text-sm uppercase tracking-widest">暂无私聊消息</p>
          </div>
        )}
      </main>

      <BottomNav current="messages" onNavigate={onNavigate} />
    </div>
  );
};

export default Messages;
