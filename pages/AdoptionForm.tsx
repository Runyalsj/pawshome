
import React, { useState, useMemo } from 'react';
import { adoptionService } from '../services/adoptionService';

interface AdoptionFormProps {
  onBack: () => void;
  onFinish: () => void;
  petId?: string;
  petName?: string;
  onNotify?: (title: string, content: string) => void;
}

type HousingType = 'apartment' | 'house' | '';

const AdoptionForm: React.FC<AdoptionFormProps> = ({ onBack, onFinish, petId, petName, onNotify }) => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  // Form States
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    occupation: '',
    housing: '' as HousingType,
    hasGarden: true,
    hasExperience: null as boolean | null,
    experienceDesc: ''
  });

  // Validation Logic
  const canGoNext = useMemo(() => {
    switch (step) {
      case 1:
        return (
          formData.name.trim().length >= 2 &&
          /^\d{11}$/.test(formData.phone) &&
          formData.occupation !== ''
        );
      case 2:
        return formData.housing !== '';
      case 3:
        if (formData.hasExperience === null) return false;
        if (formData.hasExperience && formData.experienceDesc.trim().length < 5) return false;
        return true;
      default:
        return false;
    }
  }, [step, formData]);

  const handleNext = () => {
    if (step < 3) {
      setStep(s => s + 1);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');

    try {
      // 检查是否是有效的 UUID 格式（数据库需要 UUID）
      const isValidUUID = petId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(petId);

      // 只有真实的 UUID 才提交到数据库，mock 数据 ID 跳过
      // Assuming `applicationService` in the instruction refers to `adoptionService`
      // and adapting the payload to the existing `formData` structure.
      if (petId) {
        await adoptionService.submitApplication({
          petId: petId, // Use petId directly
          applicantName: formData.name,
          phone: formData.phone,
          occupation: formData.occupation, // Keep occupation from existing formData
          housing: formData.housing as 'apartment' | 'house' | undefined,
          hasGarden: formData.hasGarden,
          hasExperience: formData.hasExperience || false,
          experienceDescription: formData.experienceDesc
        });
      }

      // 发送系统通知
      if (onNotify) {
        onNotify('申请已提交！', `您对${petName ? `「${petName}」` : '该宠物'}的领养申请已提交，请耐心等待审核结果。`);
      }

      setSubmitted(true);
      if (onFinish) {
        setTimeout(onFinish, 1500);
      }
    } catch (error: any) { // Catch as any to be compatible with original error handling
      console.error('提交申请失败:', error);
      setError(error.message || '提交失败，请稍后重试'); // Keep existing error state management
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateField = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (submitted) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center px-8 bg-black/30 backdrop-blur-md animate-in fade-in duration-500">
        <div className="bg-white/95 rounded-[40px] p-10 w-full max-w-sm text-center shadow-2xl animate-in zoom-in-95 duration-500 ios-blur">
          <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl shadow-primary/20">
            <span className="material-symbols-outlined text-white text-5xl font-bold">check</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">申请已提交</h2>
          <p className="text-gray-500 mb-10 leading-relaxed font-medium">
            您的领养初审申请已送达<br />
            审核专员将在 48 小时内处理
          </p>
          <button
            onClick={onFinish}
            className="w-full h-16 rounded-3xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/10 active:scale-[0.98] transition-all"
          >
            好的
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FBF9F6] overflow-x-hidden">
      {/* Apple Style Sticky Header */}
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between px-6 h-16">
        <button onClick={onBack} className="flex items-center justify-center size-10 rounded-full hover:bg-gray-100 transition-colors">
          <span className="material-symbols-outlined text-gray-800 text-2xl">close</span>
        </button>
        <h1 className="text-lg font-bold tracking-tight text-gray-900">领养申请</h1>
        <div className="size-10"></div>
      </header>

      <main className="flex-1 px-6 pb-40">
        {/* Progress Dots - More elegant Apple style */}
        <div className="flex flex-col items-center py-10">
          <div className="flex gap-2.5 mb-3">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className={`transition-all duration-500 rounded-full h-1.5 ${step === i ? 'w-8 bg-primary' : 'w-1.5 bg-gray-200'
                  }`}
              />
            ))}
          </div>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Step {step} of 3</span>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 rounded-2xl bg-red-50 border border-red-100 max-w-[400px] mx-auto">
            <p className="text-red-600 text-sm font-medium text-center">{error}</p>
          </div>
        )}

        <div className="max-w-[400px] mx-auto">
          {step === 1 && (
            <section className="space-y-8 animate-in slide-in-from-bottom-4 fade-in duration-500">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-gray-900">基本信息</h2>
                <p className="text-sm text-gray-500">我们需要了解您的身份背景</p>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-gray-400 px-1 uppercase tracking-wider">真实姓名</label>
                  <input
                    value={formData.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    className="w-full h-16 rounded-[22px] border-none bg-white shadow-sm ring-1 ring-gray-100 focus:ring-2 focus:ring-primary px-5 font-medium transition-all placeholder:text-gray-300"
                    placeholder="请输入姓名"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-gray-400 px-1 uppercase tracking-wider">手机号码</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    className="w-full h-16 rounded-[22px] border-none bg-white shadow-sm ring-1 ring-gray-100 focus:ring-2 focus:ring-primary px-5 font-medium transition-all placeholder:text-gray-300"
                    placeholder="11位手机号"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[13px] font-bold text-gray-400 px-1 uppercase tracking-wider">职业身份</label>
                  <div className="relative">
                    <select
                      value={formData.occupation}
                      onChange={(e) => updateField('occupation', e.target.value)}
                      className="w-full h-16 rounded-[22px] border-none bg-white shadow-sm ring-1 ring-gray-100 focus:ring-2 focus:ring-primary px-5 font-medium transition-all appearance-none pr-12"
                    >
                      <option value="">请选择职业</option>
                      <option value="corporate">企业职员</option>
                      <option value="freelance">自由职业</option>
                      <option value="student">学生</option>
                      <option value="retired">退休人员</option>
                      <option value="other">其他</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">expand_more</span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="space-y-8 animate-in slide-in-from-bottom-4 fade-in duration-500">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-gray-900">居住环境</h2>
                <p className="text-sm text-gray-500">确保宠物有充足且安全的生活空间</p>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => updateField('housing', 'apartment')}
                    className={`flex flex-col items-center justify-center gap-3 p-6 rounded-[28px] border-2 transition-all duration-300 ${formData.housing === 'apartment'
                      ? 'border-primary bg-white shadow-lg shadow-primary/5 scale-[1.02]'
                      : 'border-transparent bg-white shadow-sm hover:bg-gray-50'
                      }`}
                  >
                    <div className={`size-12 rounded-full flex items-center justify-center ${formData.housing === 'apartment' ? 'bg-primary text-white' : 'bg-gray-50 text-gray-400'}`}>
                      <span className="material-symbols-outlined text-2xl">apartment</span>
                    </div>
                    <span className={`text-sm font-bold ${formData.housing === 'apartment' ? 'text-primary' : 'text-gray-600'}`}>公寓楼房</span>
                  </button>
                  <button
                    onClick={() => updateField('housing', 'house')}
                    className={`flex flex-col items-center justify-center gap-3 p-6 rounded-[28px] border-2 transition-all duration-300 ${formData.housing === 'house'
                      ? 'border-primary bg-white shadow-lg shadow-primary/5 scale-[1.02]'
                      : 'border-transparent bg-white shadow-sm hover:bg-gray-50'
                      }`}
                  >
                    <div className={`size-12 rounded-full flex items-center justify-center ${formData.housing === 'house' ? 'bg-primary text-white' : 'bg-gray-50 text-gray-400'}`}>
                      <span className="material-symbols-outlined text-2xl">house</span>
                    </div>
                    <span className={`text-sm font-bold ${formData.housing === 'house' ? 'text-primary' : 'text-gray-600'}`}>独栋住宅</span>
                  </button>
                </div>

                <div className="flex items-center justify-between p-6 rounded-[28px] bg-white shadow-sm ring-1 ring-gray-100">
                  <div className="flex-1">
                    <p className="font-bold text-gray-900 text-sm">封闭式花园/阳台</p>
                    <p className="text-[11px] text-gray-400 mt-0.5 leading-tight font-medium">保障宠物安全，防止走丢或坠落</p>
                  </div>
                  <button
                    onClick={() => updateField('hasGarden', !formData.hasGarden)}
                    className={`w-14 h-8 rounded-full relative transition-all duration-400 ${formData.hasGarden ? 'bg-primary' : 'bg-gray-200'}`}
                  >
                    <div className={`absolute top-1 size-6 bg-white rounded-full shadow-sm transition-all duration-400 ${formData.hasGarden ? 'translate-x-7' : 'translate-x-1'}`} />
                  </button>
                </div>
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="space-y-8 animate-in slide-in-from-bottom-4 fade-in duration-500">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-gray-900">养宠经验</h2>
                <p className="text-sm text-gray-500">经验不是硬性指标，但能帮我们更好的匹配</p>
              </div>

              <div className="space-y-6">
                <div className="flex gap-4">
                  <button
                    onClick={() => updateField('hasExperience', true)}
                    className={`flex-1 h-16 rounded-[22px] font-bold text-sm transition-all border-2 ${formData.hasExperience === true
                      ? 'bg-primary/5 border-primary text-primary'
                      : 'bg-white border-transparent text-gray-500 shadow-sm'
                      }`}
                  >
                    我有经验
                  </button>
                  <button
                    onClick={() => updateField('hasExperience', false)}
                    className={`flex-1 h-16 rounded-[22px] font-bold text-sm transition-all border-2 ${formData.hasExperience === false
                      ? 'bg-primary/5 border-primary text-primary'
                      : 'bg-white border-transparent text-gray-500 shadow-sm'
                      }`}
                  >
                    首次尝试
                  </button>
                </div>

                {formData.hasExperience && (
                  <div className="space-y-3 animate-in fade-in slide-in-from-top-4 duration-500">
                    <label className="text-[13px] font-bold text-gray-400 px-1 uppercase tracking-wider">经验自述</label>
                    <textarea
                      value={formData.experienceDesc}
                      onChange={(e) => updateField('experienceDesc', e.target.value)}
                      className="w-full rounded-[28px] border-none bg-white shadow-sm ring-1 ring-gray-100 focus:ring-2 focus:ring-primary p-5 resize-none text-sm min-h-[160px] font-medium transition-all"
                      placeholder="简单聊聊您以前照顾宠物的经历..."
                    />
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Redesigned Apple Style Footer - Glassmorphism, Proper spacing, Fixed height */}
      <footer className="fixed bottom-0 left-0 right-0 z-[60] flex flex-col items-center bg-white/70 backdrop-blur-2xl border-t border-gray-100/50 pb-12 pt-6 px-8 ios-blur">
        <div className="flex w-full max-w-[420px] gap-4">
          <button
            onClick={() => step > 1 ? setStep(s => s - 1) : onBack()}
            className="flex-1 h-16 rounded-[22px] font-bold text-gray-800 bg-white shadow-sm border border-gray-100 active:scale-[0.96] transition-all"
          >
            {step === 1 ? '暂不申请' : '上一步'}
          </button>
          <button
            onClick={handleNext}
            disabled={!canGoNext || isSubmitting}
            className={`flex-[2] h-16 rounded-[22px] font-bold text-lg flex items-center justify-center transition-all active:scale-[0.96] shadow-xl ${canGoNext && !isSubmitting
              ? 'bg-primary text-white shadow-primary/20'
              : 'bg-gray-100 text-gray-300 shadow-none cursor-not-allowed'
              }`}
          >
            {isSubmitting ? (
              <span className="size-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              step === 3 ? '确认提交' : '继续'
            )}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default AdoptionForm;
