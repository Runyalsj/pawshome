
import React, { useState, useEffect } from 'react';

interface ForgotPasswordProps {
  onBack: () => void;
}

const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onBack }) => {
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [isResetting, setIsResetting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    let timer: number;
    if (countdown > 0) {
      timer = window.setInterval(() => {
        setCountdown(c => c - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleSendCode = () => {
    if (!phone) {
      alert('请输入手机号码');
      return;
    }
    setCountdown(60);
    // Simulating code sent
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!phone) return alert('请输入手机号码');
      setStep(2);
    } else {
      if (!code || !newPassword) return alert('请填写验证码和新密码');
      setIsResetting(true);
      setTimeout(() => {
        setIsResetting(false);
        setIsSuccess(true);
      }, 1500);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col min-h-screen bg-white px-8 items-center justify-center text-center">
        <div className="size-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-6">
          <span className="material-symbols-outlined text-5xl">check_circle</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">重置成功</h2>
        <p className="text-gray-500 mb-10">您的密码已成功更新，现在可以使用新密码登录了。</p>
        <button 
          onClick={onBack}
          className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-lg active:scale-95 transition-all"
        >
          返回登录
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-white px-8 pt-10 pb-10">
      <header className="flex items-center mb-10">
        <button 
          onClick={onBack}
          className="size-10 flex items-center justify-center rounded-full border border-gray-100 active:scale-90 transition-transform"
        >
          <span className="material-symbols-outlined text-gray-800">arrow_back_ios_new</span>
        </button>
        <h1 className="flex-1 text-center font-bold text-lg pr-10">找回密码</h1>
      </header>

      <div className="mb-10">
        <h2 className="text-2xl font-bold text-gray-800">
          {step === 1 ? '验证身份' : '重置密码'}
        </h2>
        <p className="text-gray-400 text-sm mt-2">
          {step === 1 ? '请输入注册时使用的手机号码' : '请输入短信验证码并设置新密码'}
        </p>
      </div>

      <div className="space-y-6">
        {step === 1 ? (
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-600 px-1">手机号码</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">smartphone</span>
              <input 
                type="tel" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-14 pl-12 pr-4 rounded-2xl border-gray-100 bg-gray-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
                placeholder="请输入您的手机号" 
              />
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-600 px-1">验证码</label>
              <div className="flex gap-3">
                <input 
                  type="text" 
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  maxLength={6}
                  className="flex-1 h-14 px-4 rounded-2xl border-gray-100 bg-gray-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all text-center tracking-widest font-bold" 
                  placeholder="请输入验证码" 
                />
                <button 
                  onClick={handleSendCode}
                  disabled={countdown > 0}
                  className={`px-4 h-14 rounded-2xl font-bold text-sm transition-all ${countdown > 0 ? 'bg-gray-100 text-gray-400' : 'bg-primary/10 text-primary border border-primary/20'}`}
                >
                  {countdown > 0 ? `${countdown}s` : '重新获取'}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-600 px-1">新密码</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">lock_reset</span>
                <input 
                  type="password" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-14 pl-12 pr-4 rounded-2xl border-gray-100 bg-gray-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
                  placeholder="不少于8位字符" 
                />
              </div>
            </div>
          </>
        )}

        <button 
          onClick={step === 1 ? handleNextStep : handleNextStep}
          disabled={isResetting}
          className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-lg active:scale-95 transition-all mt-4 flex items-center justify-center"
        >
          {isResetting ? (
            <span className="size-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          ) : (
            step === 1 ? '下一步' : '立即重置'
          )}
        </button>

        {step === 1 && (
          <div className="flex justify-center">
            <button 
              onClick={handleSendCode} 
              disabled={countdown > 0}
              className={`text-sm font-medium ${countdown > 0 ? 'text-gray-400' : 'text-primary'}`}
            >
              {countdown > 0 ? `获取验证码 (${countdown}s)` : '获取验证码'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
