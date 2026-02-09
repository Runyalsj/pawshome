
import React, { useState, useRef } from 'react';
import { PetCategory } from '../types';
import { petService } from '../services/petService';

interface PublishProps {
  onBack: () => void;
  onFinish: () => void;
  onNotify?: (title: string, content: string) => void;
}

const MAX_IMAGES = 9;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const CHARACTERISTICS_OPTIONS = ['性格温顺', '活泼好动', '亲近儿童', '受过训练', '粘人', '安静乖巧', '极其聪明', '待人真诚'];

const Publish: React.FC<PublishProps> = ({ onBack, onFinish, onNotify }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    category: PetCategory.DOG,
    breed: '',
    age: '',
    weight: '',
    location: '',
    gender: 'male' as 'male' | 'female',
    description: '',
    vaccinated: true,
    neutered: false,
    chipped: false,
    images: [] as string[],
    imageFiles: [] as File[],
    characteristics: [] as string[]
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length === 0) return;

    const remainingSlots = MAX_IMAGES - formData.images.length;
    const filesToProcess = files.slice(0, remainingSlots);

    filesToProcess.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, reader.result as string].slice(0, MAX_IMAGES),
          imageFiles: [...prev.imageFiles, file].slice(0, MAX_IMAGES)
        }));
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
      imageFiles: prev.imageFiles.filter((_, i) => i !== index)
    }));
  };

  const toggleCharacteristic = (char: string) => {
    setFormData(prev => ({
      ...prev,
      characteristics: prev.characteristics.includes(char)
        ? prev.characteristics.filter(c => c !== char)
        : [...prev.characteristics, char]
    }));
  };

  const handlePublish = async () => {
    if (!formData.name || formData.images.length === 0 || !formData.breed) return;

    setIsSubmitting(true);
    setError('');

    try {
      // 上传图片
      let imageUrls = formData.images;

      // 如果有真实文件，上传到 Supabase Storage
      if (formData.imageFiles.length > 0) {
        try {
          imageUrls = await petService.uploadPetImages(formData.imageFiles);
        } catch (uploadErr) {
          console.warn('图片上传失败，使用预览数据:', uploadErr);
          // 如果上传失败，使用 base64 预览图（仅供演示）
        }
      }

      // 创建宠物记录
      await petService.createPet({
        name: formData.name,
        category: formData.category as any,
        breed: formData.breed,
        age: formData.age || '未知',
        gender: formData.gender,
        weight: formData.weight,
        location: formData.location || '未知',
        description: formData.description,
        characteristics: formData.characteristics,
        images: imageUrls,
        vaccinated: formData.vaccinated,
        neutered: formData.neutered,
        chipped: formData.chipped
      });

      // 发送系统通知
      if (onNotify) {
        onNotify('发布成功！', `您的宠物「${formData.name}」已成功发布，正在等待有爱心的领养人。`);
      }

      setSuccess(true);
    } catch (err: any) {
      console.error('发布失败:', err);
      setError(err.message || '发布失败，请稍后重试');
      setIsSubmitting(false);
    }
  };

  const toggleField = (field: 'vaccinated' | 'neutered') => {
    setFormData(prev => ({ ...prev, [field]: !prev[field] }));
  };

  if (success) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center px-8 bg-black/40 backdrop-blur-md animate-in fade-in duration-700">
        <div className="bg-white/95 rounded-[48px] p-10 w-full max-w-sm text-center shadow-2xl animate-in zoom-in-95 duration-500 ios-blur">
          <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-primary/30">
            <span className="material-symbols-outlined text-white text-5xl font-bold">celebration</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3 tracking-tight">发布成功</h2>
          <p className="text-gray-500 mb-10 leading-relaxed font-medium px-4">
            您的宠物伙伴信息已同步至社区<br />正等待温暖的家
          </p>
          <button
            onClick={onFinish}
            className="w-full h-16 rounded-[28px] bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 active:scale-95 transition-all"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#FBF9F6] overflow-hidden font-sans">
      {/* Header */}
      <header className="shrink-0 z-50 bg-white/80 backdrop-blur-2xl border-b border-gray-100 flex items-center justify-between px-6 h-16 ios-blur">
        <button
          onClick={onBack}
          className="text-gray-400 font-bold text-[15px] active:opacity-60 transition-opacity"
        >
          取消
        </button>
        <h1 className="text-[17px] font-bold tracking-tight text-gray-900">发布领养信息</h1>
        <div className="w-8"></div>
      </header>

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto px-6 pt-6 scroll-smooth hide-scrollbar">
        <div className="max-w-[420px] mx-auto space-y-8 pb-32">

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-100">
              <p className="text-red-600 text-sm font-medium text-center">{error}</p>
            </div>
          )}

          {/* Photo Grid */}
          <section className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">宠物照片 ({formData.images.length}/{MAX_IMAGES})</span>
              <span className="text-[10px] font-bold text-gray-300 italic uppercase">第一张将作为封面</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {formData.images.map((img, index) => (
                <div key={index} className="relative aspect-square rounded-2xl overflow-hidden shadow-sm group">
                  <img src={img} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500" alt="upload" />
                  <button
                    onClick={() => removeImage(index)}
                    className="absolute top-1.5 right-1.5 size-6 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                </div>
              ))}

              {formData.images.length < MAX_IMAGES && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-2xl border-2 border-dashed border-gray-200 bg-white flex flex-col items-center justify-center gap-1 active:bg-gray-50 transition-all text-gray-300"
                >
                  <span className="material-symbols-outlined text-3xl">add_a_photo</span>
                  <span className="text-[10px] font-bold">上传照片</span>
                </button>
              )}
            </div>
            <input type="file" ref={fileInputRef} multiple accept="image/*" className="hidden" onChange={handleFileChange} />
          </section>

          {/* Details Card */}
          <section className="space-y-4">
            <div className="px-1">
              <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">基础信息</span>
            </div>

            <div className="bg-white rounded-[32px] shadow-sm ring-1 ring-gray-100 overflow-hidden">
              {/* Name */}
              <FormField label="宠物昵称" value={formData.name} placeholder="比如：布丁" onChange={(v) => setFormData(p => ({ ...p, name: v }))} />

              {/* Category & Breed */}
              <div className="h-px bg-gray-50 mx-5" />
              <div className="relative flex items-center h-16 px-5 gap-4 active:bg-gray-50 transition-colors">
                <span className="text-sm font-bold text-gray-800 w-24">宠物种类</span>
                <span className="text-sm font-bold text-primary flex-1">{formData.category}</span>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(p => ({ ...p, category: e.target.value as PetCategory }))}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                >
                  {Object.values(PetCategory).filter(c => c !== PetCategory.ALL).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <span className="material-symbols-outlined text-gray-300">expand_more</span>
              </div>

              <div className="h-px bg-gray-50 mx-5" />
              <FormField label="宠物品种" value={formData.breed} placeholder="比如：金毛、英短" onChange={(v) => setFormData(p => ({ ...p, breed: v }))} />

              <div className="h-px bg-gray-50 mx-5" />
              <FormField label="宠物年龄" value={formData.age} placeholder="比如：2岁、3个月" onChange={(v) => setFormData(p => ({ ...p, age: v }))} />

              <div className="h-px bg-gray-50 mx-5" />
              <FormField label="宠物体重" value={formData.weight} placeholder="比如：5 公斤" onChange={(v) => setFormData(p => ({ ...p, weight: v }))} />

              <div className="h-px bg-gray-50 mx-5" />
              <FormField label="所在地区" value={formData.location} placeholder="比如：上海市 浦东新区" onChange={(v) => setFormData(p => ({ ...p, location: v }))} />
            </div>
          </section>

          {/* Characteristics Chips */}
          <section className="space-y-4">
            <div className="px-1">
              <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">性格标签</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {CHARACTERISTICS_OPTIONS.map(char => (
                <button
                  key={char}
                  onClick={() => toggleCharacteristic(char)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${formData.characteristics.includes(char)
                    ? 'bg-primary border-primary text-white shadow-md'
                    : 'bg-white border-gray-100 text-gray-400 active:bg-gray-50'
                    }`}
                >
                  {char}
                </button>
              ))}
            </div>
          </section>

          {/* Gender */}
          <section className="space-y-4">
            <div className="px-1">
              <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">性别选择</span>
            </div>
            <div className="bg-white rounded-[24px] p-1 shadow-sm ring-1 ring-gray-100 flex">
              <button
                onClick={() => setFormData(p => ({ ...p, gender: 'male' }))}
                className={`flex-1 h-12 rounded-[20px] text-sm font-bold transition-all ${formData.gender === 'male' ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-gray-400'}`}
              >
                雄性 / Boy
              </button>
              <button
                onClick={() => setFormData(p => ({ ...p, gender: 'female' }))}
                className={`flex-1 h-12 rounded-[20px] text-sm font-bold transition-all ${formData.gender === 'female' ? 'bg-pink-50 text-pink-600 shadow-sm' : 'text-gray-400'}`}
              >
                雌性 / Girl
              </button>
            </div>
          </section>

          {/* Health Toggles */}
          <section className="space-y-4">
            <div className="px-1">
              <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">健康情况</span>
            </div>
            <div className="bg-white rounded-[32px] shadow-sm ring-1 ring-gray-100 p-2 space-y-1">
              <ToggleItem label="已接种疫苗" icon="vaccines" active={formData.vaccinated} onToggle={() => toggleField('vaccinated')} />
              <ToggleItem label="已完成绝育" icon="content_cut" active={formData.neutered} onToggle={() => toggleField('neutered')} />
            </div>
          </section>

          {/* Story Textarea */}
          <section className="space-y-4">
            <div className="px-1">
              <span className="text-[11px] font-black text-gray-300 uppercase tracking-[0.2em]">领养故事</span>
            </div>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))}
              placeholder="分享一下它的故事、生活习性以及对领养家庭的期望..."
              className="w-full min-h-[160px] rounded-[32px] border-none bg-white shadow-sm ring-1 ring-gray-100 focus:ring-2 focus:ring-primary/40 p-6 text-sm font-bold leading-relaxed transition-all placeholder:text-gray-300"
            />
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="shrink-0 z-50 bg-white/80 backdrop-blur-3xl border-t border-gray-100 pb-10 pt-5 px-8 ios-blur">
        <button
          onClick={handlePublish}
          disabled={!formData.name || formData.images.length === 0 || isSubmitting || !formData.breed}
          className={`relative w-full h-16 rounded-[24px] font-black text-[17px] overflow-hidden transition-all duration-500 active:scale-[0.97] shadow-xl flex items-center justify-center ${formData.name && formData.images.length > 0 && formData.breed && !isSubmitting
            ? 'bg-primary text-white shadow-primary/30'
            : 'bg-gray-100 text-gray-300 shadow-none'
            }`}
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center gap-3">
              <span className="size-5 border-[3px] border-white/30 border-t-white rounded-full animate-spin" />
              <span>正在同步...</span>
            </div>
          ) : '立即发布宠物'}
        </button>
      </footer>
    </div>
  );
};

const FormField: React.FC<{ label: string, value: string, placeholder: string, onChange: (v: string) => void }> = ({ label, value, placeholder, onChange }) => (
  <div className="flex items-center h-16 px-5 gap-4">
    <span className="text-sm font-bold text-gray-800 w-24">{label}</span>
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="flex-1 border-none bg-transparent focus:ring-0 text-sm font-bold text-gray-900 placeholder:text-gray-300"
    />
  </div>
);

const ToggleItem: React.FC<{ label: string, icon: string, active: boolean, onToggle: () => void }> = ({ label, icon, active, onToggle }) => (
  <div
    onClick={onToggle}
    className="flex items-center h-16 px-4 justify-between cursor-pointer active:bg-gray-50 transition-colors rounded-[24px]"
  >
    <div className="flex items-center gap-4">
      <div className={`size-8 rounded-lg flex items-center justify-center transition-all ${active ? 'bg-primary/10 text-primary' : 'bg-gray-50 text-gray-300'}`}>
        <span className="material-symbols-outlined text-lg">{icon}</span>
      </div>
      <span className="text-sm font-bold text-gray-800">{label}</span>
    </div>
    <div className={`w-11 h-6 rounded-full relative transition-all duration-300 ${active ? 'bg-primary' : 'bg-gray-200'}`}>
      <div className={`absolute top-0.5 size-5 bg-white rounded-full shadow-sm transition-all duration-300 ${active ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
    </div>
  </div>
);

export default Publish;
