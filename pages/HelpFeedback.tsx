
import React, { useState, useRef } from 'react';

interface HelpFeedbackProps {
  onBack: () => void;
}

const FAQ_LIST = [
  { q: '如何申请领养？', a: '在首页选择您心仪的宠物，点击进入详情页，点击“立即申请领养”并填写相关信息即可。' },
  { q: '领养审核需要多久？', a: '通常在提交申请后的 48 小时内，我们的工作人员或送养人会与您联系进行初步沟通' },
  { q: '领养是免费的吗？', a: '平台倡导公益领养。部分救助站可能会收取少量的疫苗或绝育押金，建议您在联系时详细咨询。' },
  { q: '我可以发布领养信息吗？', a: '可以的。点击底部导航栏中间的“+”按钮，即可填写并发布宠物的领养信息。' },
];

const MAX_FEEDBACK_IMAGES = 3;

const HelpFeedback: React.FC<HelpFeedbackProps> = ({ onBack }) => {
  const [feedback, setFeedback] = useState('');
  const [feedbackImages, setFeedbackImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // FIX: Explicitly cast to File[] to ensure the 'file' variable is correctly typed as Blob/File for readAsDataURL
    const files = Array.from(e.target.files || []) as File[];
    if (files.length === 0) return;

    const remainingSlots = MAX_FEEDBACK_IMAGES - feedbackImages.length;
    const filesToProcess = files.slice(0, remainingSlots);

    filesToProcess.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFeedbackImages(prev => [...prev, reader.result as string].slice(0, MAX_FEEDBACK_IMAGES));
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setFeedbackImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!feedback.trim()) return;
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setFeedback('');
        setFeedbackImages([]);
      }, 3000);
    }, 1500);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F6] pb-10">
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-6 h-16 ios-blur">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full active:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">arrow_back_ios_new</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">帮助与反馈</h1>
        <div className="size-10"></div>
      </header>

      <main className="px-6 py-6 space-y-8 overflow-y-auto hide-scrollbar">
        <section>
          <div className="px-1 mb-4">
            <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">常见问题</span>
          </div>
          <div className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-gray-100/50">
            {FAQ_LIST.map((item, idx) => (
              <div key={idx} className="p-5 border-b border-gray-50 last:border-0">
                <p className="text-[14px] font-black text-gray-900 mb-2 flex items-center gap-2">
                  <span className="size-5 rounded-md bg-primary/10 text-primary flex items-center justify-center text-[10px]">Q</span>
                  {item.q}
                </p>
                <p className="text-[13px] text-gray-500 leading-relaxed pl-7">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="px-1">
            <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">问题反馈</span>
          </div>
          <div className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100/50">
            <p className="text-xs text-gray-400 mb-4 font-medium leading-relaxed">
              您的建议是我们前进的动力。如果有任何使用问题或功能建议，请在此留言。
            </p>
            <textarea 
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="请输入您的反馈意见..."
              className="w-full h-32 rounded-[24px] border-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 p-5 text-sm font-medium transition-all placeholder:text-gray-300 mb-4"
            />
            
            {/* 图片上传区域 */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-[10px] font-black text-gray-300 uppercase tracking-wider">添加图片 ({feedbackImages.length}/{MAX_FEEDBACK_IMAGES})</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {feedbackImages.map((img, index) => (
                  <div key={index} className="relative aspect-square rounded-2xl overflow-hidden bg-gray-100 group shadow-sm border border-gray-50">
                    <img src={img} className="w-full h-full object-cover" alt="feedback" />
                    <button 
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 size-6 bg-black/40 backdrop-blur-md rounded-full text-white flex items-center justify-center active:scale-90 transition-transform"
                    >
                      <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                  </div>
                ))}
                {feedbackImages.length < MAX_FEEDBACK_IMAGES && (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-2xl border-2 border-dashed border-gray-100 bg-gray-50/50 flex flex-col items-center justify-center gap-1 active:bg-gray-100 transition-all text-gray-300"
                  >
                    <span className="material-symbols-outlined text-2xl">add_a_photo</span>
                    <span className="text-[10px] font-bold">上传</span>
                  </button>
                )}
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                multiple 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange} 
              />
            </div>

            <button 
              onClick={handleSubmit}
              disabled={!feedback.trim() || isSubmitting}
              className={`w-full h-14 rounded-[20px] font-black text-sm flex items-center justify-center transition-all active:scale-[0.98] ${
                feedback.trim() && !isSubmitting 
                  ? 'bg-primary text-white shadow-xl shadow-primary/20' 
                  : 'bg-gray-100 text-gray-300 shadow-none'
              }`}
            >
              {isSubmitting ? (
                <span className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                isSuccess ? '提交成功，感谢您的建议！' : '提交反馈'
              )}
            </button>
          </div>
        </section>

        <section className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100/50 flex items-center justify-between">
           <div className="flex items-center gap-4">
             <div className="size-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center">
               <span className="material-symbols-outlined">headset_mic</span>
             </div>
             <div>
               <p className="text-sm font-black text-gray-900">联系在线客服</p>
               <p className="text-[10px] text-gray-400 font-medium">工作时间：09:00 - 21:00</p>
             </div>
           </div>
           <button className="h-10 px-5 rounded-full bg-gray-50 text-gray-900 text-xs font-black active:bg-gray-100 transition-colors">
             立即沟通
           </button>
        </section>
      </main>
    </div>
  );
};

export default HelpFeedback;
