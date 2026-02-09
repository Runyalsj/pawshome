
import React, { useState, useRef, useEffect } from 'react';
import { Owner, ChatMessage } from '../types';
import { GoogleGenAI } from "@google/genai";

interface ChatWindowProps {
  partner: Owner;
  onBack: () => void;
  onUpdateLastMessage: (text: string) => void;
  onViewPartnerProfile?: () => void;
}

const QUICK_REPLIES = [
  "它还在等待领养吗？",
  "可以预约线下见面吗？",
  "性格温顺吗？粘人吗？",
  "需要准备什么领养资料？",
  "平时吃什么品牌的粮食？"
];

const REPORT_REASONS = [
  "发布虚假宠物信息",
  "疑似骗取押金/费用",
  "言语骚扰或谩骂",
  "头像或资料违规",
  "诱导私下交易（脱离平台）",
  "其他违规行为"
];

const ChatWindow: React.FC<ChatWindowProps> = ({ partner, onBack, onUpdateLastMessage, onViewPartnerProfile }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'partner', text: `你好，我是 ${partner.name}。看到你对领养感兴趣，请问有什么可以帮你的吗？`, time: '上午 10:00' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [reportingReason, setReportingReason] = useState<string | null>(null);
  const [isReporting, setIsReporting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Safely initialize AI
  const apiKey = process.env.API_KEY;
  const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isActionMenuOpen]);

  // 本地回复模板
  const LOCAL_REPLIES = [
    "收到你的消息了！请稍等，我查看一下资料。",
    "好的，等我确认一下情况后再回复你哦～",
    "谢谢你的关注！这只毛孩子确实很可爱呢。",
    "明白了，我会尽快给你回复的！",
    "你说的很有道理，我们可以进一步沟通。",
    "这个问题问得好，我来给你详细说明一下。",
    "没问题！有什么其他想了解的都可以问我。",
    "好的，我记下来了，稍后给你详细回复。"
  ];

  const handleSend = async (content: { text?: string, image?: string }) => {
    if (!content.text?.trim() && !content.image) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'me',
      text: content.text,
      image: content.image,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsActionMenuOpen(false);
    onUpdateLastMessage(content.text || "[图片]");

    // Simulate partner response
    setIsTyping(true);

    // 生成回复的函数
    const generateReply = async (): Promise<string> => {
      // 尝试使用 AI
      try {
        if (ai) {
          let prompt = `作为一个宠物主人/救助站工作人员 ${partner.name}，正在回复一个领养人的消息。`;
          if (content.image) {
            prompt += `用户刚刚发送了一张照片。请给出一个赞美照片或询问照片背景的友好、简短回复。`;
          } else {
            prompt += `用户说：“${content.text}”。请给出专业的回复。回复要简短友好，不超过50字。`;
          }

          const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { temperature: 0.8 }
          });

          if (response.text) {
            return response.text;
          }
        }
      } catch (error) {
        console.error("AI Chat Error:", error);
      }

      // 回退到本地回复
      if (content.image) {
        return "哇，这张照片真不错！";
      }

      // 根据用户消息智能选择回复
      const text = content.text?.toLowerCase() || '';
      if (text.includes('领养') || text.includes('申请')) {
        return "关于领养流程，你可以先在宠物详情页提交申请，我们会尽快审核通过的！";
      } else if (text.includes('性格') || text.includes('脾气')) {
        return "这只毛孩子性格很温顺，特别亲人，和小朋友也相处得很好呢！";
      } else if (text.includes('见面') || text.includes('看看')) {
        return "当然可以预约见面！你方便的话可以告诉我时间，我们来安排。";
      } else if (text.includes('粮') || text.includes('吃')) {
        return "平时主要吃皇家猫粮/狗粮，偶尔会加点鸡胸肉作为零食。";
      } else if (text.includes('疫苗') || text.includes('健康')) {
        return "已经打过全部疫苗了，身体很健康！驱虫也是定期做的。";
      }

      return LOCAL_REPLIES[Math.floor(Math.random() * LOCAL_REPLIES.length)];
    };

    try {
      const replyText = await generateReply();

      const partnerMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'partner',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      // 模拟打字延迟
      setTimeout(() => {
        setMessages(prev => [...prev, partnerMsg]);
        onUpdateLastMessage(partnerMsg.text || "");
        setIsTyping(false);
      }, 800 + Math.random() * 1200);

    } catch (error) {
      console.error("Reply Error:", error);
      setIsTyping(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleSend({ image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const clearHistory = () => {
    if (confirm("确定要清空与该用户的聊天记录吗？此操作不可撤销。")) {
      setMessages([]);
      setIsMoreMenuOpen(false);
      onUpdateLastMessage("聊天记录已清空");
    }
  };

  const submitReport = () => {
    if (!reportingReason) return;
    setIsReporting(true);
    setTimeout(() => {
      setIsReporting(false);
      setReportSuccess(true);
      setTimeout(() => {
        setReportSuccess(false);
        setIsReportModalOpen(false);
        setReportingReason(null);
      }, 2000);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-screen bg-[#F7F7F7] relative overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-4 h-16 ios-blur shrink-0">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5">
            <h1 className="text-base font-black text-gray-900">{partner.name}</h1>
            <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-md font-black uppercase tracking-tighter">
              {partner.role}
            </span>
          </div>
          <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1 uppercase tracking-widest">
            <span className={`size-1.5 rounded-full ${isMuted ? 'bg-gray-300' : 'bg-green-500'}`}></span>
            {isMuted ? '静音中' : '当前在线'}
          </span>
        </div>
        <button
          onClick={() => setIsMoreMenuOpen(true)}
          className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors"
        >
          <span className="material-symbols-outlined text-gray-800">more_horiz</span>
        </button>
      </header>

      {/* Messages Area */}
      <main ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 space-y-6 scroll-smooth hide-scrollbar">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full opacity-20">
            <span className="material-symbols-outlined text-6xl mb-2">history</span>
            <p className="text-xs font-bold uppercase tracking-widest">暂无聊天记录</p>
          </div>
        ) : (
          <>
            <div className="flex justify-center">
              <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest bg-white/50 px-3 py-1 rounded-full border border-gray-50 shadow-sm">
                今天 上午 10:00
              </span>
            </div>

            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                <div className={`flex gap-3 max-w-[85%] ${msg.sender === 'me' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <img
                    src={msg.sender === 'me' ? 'https://i.pravatar.cc/150?u=me' : partner.avatar}
                    className="size-10 rounded-2xl object-cover shadow-sm border border-white shrink-0"
                    alt="avatar"
                  />
                  <div className="flex flex-col gap-1">
                    <div className={`rounded-[22px] overflow-hidden text-sm font-medium shadow-sm leading-relaxed ${msg.sender === 'me'
                      ? 'bg-primary text-white rounded-tr-none'
                      : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                      }`}>
                      {msg.image && (
                        <img src={msg.image} className="max-w-[200px] h-auto object-cover block" alt="Sent" />
                      )}
                      {msg.text && (
                        <div className="p-4">{msg.text}</div>
                      )}
                    </div>
                    <span className={`text-[10px] font-bold text-gray-300 ${msg.sender === 'me' ? 'text-right' : 'text-left'}`}>
                      {msg.time} {msg.sender === 'me' && '· 已读'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {isTyping && (
          <div className="flex justify-start animate-in fade-in duration-300">
            <div className="flex gap-3">
              <img src={partner.avatar} className="size-10 rounded-2xl object-cover border border-white shadow-sm" alt="avatar" />
              <div className="bg-white border border-gray-100 p-4 rounded-[22px] rounded-tl-none shadow-sm flex items-center gap-1">
                <div className="size-1.5 bg-gray-300 rounded-full animate-bounce"></div>
                <div className="size-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="size-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Input Area */}
      <footer className="bg-white/95 backdrop-blur-2xl border-t border-gray-100 ios-blur shrink-0">
        {/* Quick Replies */}
        <div className="px-4 py-3 overflow-x-auto hide-scrollbar">
          <div className="flex gap-2 min-w-max">
            {QUICK_REPLIES.map((reply, idx) => (
              <button
                key={idx}
                onClick={() => handleSend({ text: reply })}
                className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-full text-xs font-bold text-gray-500 active:scale-90 transition-transform hover:bg-white hover:text-primary hover:border-primary/30"
              >
                {reply}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 pb-4 pt-1 flex items-center gap-3">
          <button
            onClick={() => setIsActionMenuOpen(!isActionMenuOpen)}
            className={`size-12 rounded-2xl flex items-center justify-center transition-all active:scale-95 ${isActionMenuOpen ? 'bg-primary text-white rotate-45' : 'bg-gray-50 text-gray-400'
              }`}
          >
            <span className="material-symbols-outlined text-2xl">add_circle</span>
          </button>

          <div className="flex-1 relative">
            <input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onFocus={() => {
                setIsActionMenuOpen(false);
                setIsMoreMenuOpen(false);
              }}
              onKeyPress={(e) => e.key === 'Enter' && handleSend({ text: inputText })}
              placeholder="发送消息..."
              className="w-full h-12 pl-4 pr-12 rounded-2xl border-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all text-sm font-medium"
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300">
              <span className="material-symbols-outlined text-xl">mood</span>
            </button>
          </div>

          <button
            onClick={() => handleSend({ text: inputText })}
            disabled={(!inputText.trim() && !isActionMenuOpen) || isTyping}
            className={`size-12 rounded-2xl flex items-center justify-center shadow-lg transition-all active:scale-95 ${inputText.trim() && !isTyping ? 'bg-primary text-white shadow-primary/20' : 'bg-gray-100 text-gray-300 shadow-none'
              }`}
          >
            <span className="material-symbols-outlined">send</span>
          </button>
        </div>

        {/* Action Panel */}
        {isActionMenuOpen && (
          <div className="px-6 py-6 grid grid-cols-4 gap-y-6 animate-in slide-in-from-bottom-4 duration-300 bg-gray-50/50 border-t border-gray-100">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center gap-2 active:scale-90 transition-transform group"
            >
              <div className="size-14 rounded-2xl bg-white text-blue-500 flex items-center justify-center shadow-sm border border-gray-100 group-hover:border-primary/30 transition-colors">
                <span className="material-symbols-outlined text-2xl">image</span>
              </div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">发送照片</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        )}

        <div className="h-6"></div>
      </footer>

      {/* More Settings Menu Overlay */}
      {isMoreMenuOpen && (
        <div className="fixed inset-0 z-[100] animate-in fade-in duration-200">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsMoreMenuOpen(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 p-4 animate-in slide-in-from-bottom duration-300">
            <div className="max-w-[440px] mx-auto space-y-2">
              <div className="bg-white/90 backdrop-blur-2xl rounded-[32px] overflow-hidden shadow-2xl border border-white/50">
                <div className="px-6 py-6 border-b border-gray-100/50 flex items-center gap-4">
                  <img src={partner.avatar} className="size-14 rounded-2xl object-cover shadow-sm" alt="avatar" />
                  <div>
                    <h3 className="font-black text-gray-900">{partner.name}</h3>
                    <p className="text-[11px] text-gray-400 font-bold tracking-widest uppercase">{partner.role}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1">
                  <MenuAction
                    icon="person_search"
                    label="查看个人资料"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      onViewPartnerProfile?.();
                    }}
                  />
                  <MenuAction
                    icon={isMuted ? 'notifications_active' : 'notifications_off'}
                    label={isMuted ? '取消静音' : '消息免打扰'}
                    onClick={() => setIsMuted(!isMuted)}
                  />
                  <MenuAction
                    icon="delete_sweep"
                    label="清空聊天记录"
                    onClick={clearHistory}
                    danger
                  />
                </div>
              </div>

              <div className="bg-white/90 backdrop-blur-2xl rounded-[32px] overflow-hidden shadow-2xl border border-white/50">
                <MenuAction
                  icon="report"
                  label="投诉与举报"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setIsReportModalOpen(true);
                  }}
                  danger
                />
              </div>

              <button
                onClick={() => setIsMoreMenuOpen(false)}
                className="w-full h-16 bg-white rounded-[32px] font-black text-gray-900 shadow-xl active:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <div className="h-4"></div>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal Overlay */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-[110] animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => !isReporting && setIsReportModalOpen(false)} />
          <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 bg-white rounded-[40px] p-8 shadow-2xl animate-in zoom-in-95 duration-300">
            {reportSuccess ? (
              <div className="text-center py-6 animate-in fade-in zoom-in-90">
                <div className="size-20 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-green-200">
                  <span className="material-symbols-outlined text-4xl">check</span>
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-2">提交成功</h3>
                <p className="text-sm text-gray-400 font-medium">感谢您的反馈，我们将尽快处理。</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-black text-gray-900">投诉与举报</h3>
                  <button onClick={() => setIsReportModalOpen(false)} disabled={isReporting}>
                    <span className="material-symbols-outlined text-gray-300">close</span>
                  </button>
                </div>

                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-4">请选择投诉原因</p>
                <div className="space-y-2 mb-8 max-h-[40vh] overflow-y-auto hide-scrollbar">
                  {REPORT_REASONS.map((reason) => (
                    <button
                      key={reason}
                      onClick={() => setReportingReason(reason)}
                      className={`w-full p-4 rounded-2xl flex items-center justify-between border transition-all ${reportingReason === reason
                        ? 'bg-primary/5 border-primary text-primary shadow-sm'
                        : 'bg-gray-50 border-transparent text-gray-600 active:bg-gray-100'
                        }`}
                    >
                      <span className="text-sm font-bold">{reason}</span>
                      {reportingReason === reason && <span className="material-symbols-outlined text-primary text-sm">check_circle</span>}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={submitReport}
                    disabled={!reportingReason || isReporting}
                    className={`h-14 rounded-2xl font-black text-sm flex items-center justify-center transition-all ${reportingReason && !isReporting
                      ? 'bg-red-500 text-white shadow-xl shadow-red-200 active:scale-95'
                      : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                      }`}
                  >
                    {isReporting ? (
                      <span className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : '提交投诉'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const MenuAction: React.FC<{
  icon: string,
  label: string,
  onClick: () => void,
  danger?: boolean
}> = ({ icon, label, onClick, danger }) => (
  <button
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    className={`w-full h-16 px-6 flex items-center gap-4 active:bg-gray-50/50 transition-colors border-b border-gray-50/30 last:border-0 ${danger ? 'text-red-500' : 'text-gray-800'}`}
  >
    <span className="material-symbols-outlined text-2xl">{icon}</span>
    <span className="text-sm font-bold">{label}</span>
    <span className="material-symbols-outlined ml-auto text-gray-300 text-sm">chevron_right</span>
  </button>
);

export default ChatWindow;
