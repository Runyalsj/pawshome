
import React, { useState } from 'react';
import { authService } from '../services/authService';

interface LoginProps {
  onLogin: () => void;
  onRegister: () => void;
  onPrivacy: () => void;
  onForgot: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onRegister, onPrivacy, onForgot }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const isFormValid = email.trim() !== '' && password.trim() !== '' && agreed;

  const handleLogin = async () => {
    if (!isFormValid || isLoading) return;

    setIsLoading(true);
    setError('');

    try {
      await authService.signIn({ email, password });
      onLogin();
    } catch (err: any) {
      console.error('登录失败:', err);
      if (err.message?.includes('Invalid login credentials')) {
        setError('邮箱或密码错误');
      } else if (err.message?.includes('Email not confirmed')) {
        setError('请先验证邮箱后再登录');
      } else {
        setError(err.message || '登录失败，请稍后重试');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white px-8 pt-16 pb-10">
      {/* Logo & Welcome Header */}
      <div className="flex flex-col items-center mb-10">
        <div className="size-16 bg-primary rounded-[22px] flex items-center justify-center mb-6 shadow-md shadow-primary/10">
          <span className="material-symbols-outlined text-white text-3xl">pets</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">欢迎回到 PawsHome</h1>
        <p className="text-gray-400 text-sm mt-1.5">登录以发现更多可爱的伙伴</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 rounded-2xl bg-red-50 border border-red-100">
          <p className="text-red-600 text-sm font-medium text-center">{error}</p>
        </div>
      )}

      {/* Input Fields */}
      <div className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 px-0.5">邮箱地址</label>
          <div className="relative group">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors">mail</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-[58px] pl-12 pr-4 rounded-2xl border-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all text-gray-800 placeholder:text-gray-300"
              placeholder="请输入您的邮箱"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 px-0.5">密码</label>
          <div className="relative group">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors">lock</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-[58px] pl-12 pr-4 rounded-2xl border-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all text-gray-800 placeholder:text-gray-300"
              placeholder="请输入密码"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button onClick={onForgot} className="text-sm font-semibold text-primary/80 hover:text-primary transition-colors">
            忘记密码？
          </button>
        </div>

        {/* Login Button */}
        <button
          onClick={handleLogin}
          disabled={!isFormValid || isLoading}
          className={`w-full h-[58px] rounded-2xl font-bold text-lg shadow-xl active:scale-[0.98] transition-all mt-4 flex items-center justify-center ${isFormValid && !isLoading
            ? 'bg-primary text-white shadow-primary/20 cursor-pointer'
            : 'bg-gray-200 text-gray-400 shadow-none cursor-not-allowed'
            }`}
        >
          {isLoading ? (
            <span className="size-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            '立即登录'
          )}
        </button>
      </div>

      {/* Footer Section */}
      <div className="mt-auto flex flex-col items-center">
        <div className="text-center mb-6">
          <p className="text-gray-400 text-sm font-medium">
            还没有账号？
            <button onClick={onRegister} className="text-primary font-bold ml-1.5 hover:underline">立即注册</button>
          </p>
        </div>

        {/* Agreement Section */}
        <div className="flex items-center justify-center gap-2">
          <label className="relative flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="sr-only peer"
            />
            <div className="size-4 rounded border border-gray-300 bg-white peer-checked:bg-primary peer-checked:border-primary transition-all flex items-center justify-center">
              {agreed && <span className="material-symbols-outlined text-white text-[10px] font-bold">check</span>}
            </div>
          </label>
          <span className="text-[11px] text-gray-400">
            我已阅读并同意 <button onClick={onPrivacy} className="text-gray-500 font-bold hover:underline">用户协议</button> 和 <button onClick={onPrivacy} className="text-gray-500 font-bold hover:underline">隐私政策</button>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;
