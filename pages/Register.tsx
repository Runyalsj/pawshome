
import React, { useState } from 'react';
import { authService } from '../services/authService';

interface RegisterProps {
  onBack: () => void;
  onPrivacy: () => void;
}

const Register: React.FC<RegisterProps> = ({ onBack, onPrivacy }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const isFormValid =
    name.trim().length > 0 &&
    email.includes('@') &&
    password.length >= 6 &&
    agreed;

  const handleRegister = async () => {
    if (!isFormValid || isLoading) return;

    setIsLoading(true);
    setError('');

    try {
      await authService.signUp({ email, password, name });
      setSuccess(true);
    } catch (err: any) {
      console.error('注册失败:', err);
      if (err.message?.includes('already registered')) {
        setError('该邮箱已被注册');
      } else if (err.message?.includes('Password')) {
        setError('密码至少需要6位字符');
      } else {
        setError(err.message || '注册失败，请稍后重试');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col min-h-screen bg-white px-8 pt-16 pb-10 items-center justify-center">
        <div className="size-24 bg-primary rounded-full flex items-center justify-center mb-8 shadow-2xl shadow-primary/30">
          <span className="material-symbols-outlined text-white text-5xl">mark_email_read</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">注册成功！</h1>
        <p className="text-gray-500 text-center mb-10 leading-relaxed">
          我们已发送验证邮件到您的邮箱<br />
          请点击邮件中的链接完成验证
        </p>
        <button
          onClick={onBack}
          className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 active:scale-95 transition-all"
        >
          前往登录
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-white px-8 pt-10 pb-10">
      <button
        onClick={onBack}
        className="size-10 flex items-center justify-center rounded-full border border-gray-100 mb-8 active:scale-90 transition-transform"
      >
        <span className="material-symbols-outlined text-gray-800">arrow_back_ios_new</span>
      </button>

      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-800">创建新账号</h1>
        <p className="text-gray-400 text-sm mt-2">加入我们，为流浪动物寻找温馨的家</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 rounded-2xl bg-red-50 border border-red-100">
          <p className="text-red-600 text-sm font-medium text-center">{error}</p>
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-gray-600 px-1">您的昵称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-14 px-4 rounded-2xl border-gray-100 bg-gray-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            placeholder="请输入昵称"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-gray-600 px-1">邮箱地址</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-14 px-4 rounded-2xl border-gray-100 bg-gray-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            placeholder="请输入您的邮箱"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-gray-600 px-1">设置密码</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-14 px-4 rounded-2xl border-gray-100 bg-gray-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            placeholder="不少于6位字符"
          />
        </div>

        <div className="flex items-start gap-2 py-2">
          <div className="relative flex items-center pt-1">
            <input
              type="checkbox"
              id="terms"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="sr-only peer"
            />
            <div className="size-5 rounded border border-gray-200 bg-white peer-checked:bg-primary peer-checked:border-primary transition-all flex items-center justify-center cursor-pointer">
              {agreed && <span className="material-symbols-outlined text-white text-sm font-bold">check</span>}
            </div>
            <label htmlFor="terms" className="absolute inset-0 cursor-pointer"></label>
          </div>
          <label htmlFor="terms" className="text-xs text-gray-500 leading-relaxed cursor-pointer select-none">
            我已阅读并同意 <button onClick={(e) => { e.preventDefault(); onPrivacy(); }} className="text-primary font-medium hover:underline">用户协议</button> 和 <button onClick={(e) => { e.preventDefault(); onPrivacy(); }} className="text-primary font-medium hover:underline">隐私保护政策</button>
          </label>
        </div>

        <button
          onClick={handleRegister}
          disabled={!isFormValid || isLoading}
          className={`w-full h-14 rounded-2xl font-bold text-lg shadow-lg transition-all mt-4 active:scale-95 flex items-center justify-center ${isFormValid && !isLoading
            ? 'bg-primary text-white shadow-primary/20'
            : 'bg-gray-200 text-gray-400 shadow-none cursor-not-allowed'
            }`}
        >
          {isLoading ? (
            <span className="size-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            '完成注册'
          )}
        </button>
      </div>

      <div className="mt-auto text-center">
        <p className="text-gray-500 text-sm">
          已经有账号了？
          <button onClick={onBack} className="text-primary font-bold ml-1">返回登录</button>
        </p>
      </div>
    </div>
  );
};

export default Register;
