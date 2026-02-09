
import React from 'react';

interface PrivacyPolicyProps {
  onBack: () => void;
}

const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col min-h-screen bg-white overflow-y-auto">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center p-4 h-16">
        <button onClick={onBack} className="size-10 flex items-center justify-center rounded-full border border-gray-100 active:scale-90 transition-transform">
          <span className="material-symbols-outlined text-gray-800">arrow_back_ios_new</span>
        </button>
        <h1 className="flex-1 text-center font-bold text-lg pr-10">用户协议与隐私政策</h1>
      </header>

      <main className="p-6 space-y-6 text-gray-600 text-sm leading-relaxed">
        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-3">1. 协议确认</h2>
          <p>欢迎使用 PawsHome。在您开始注册或使用本应用前，请仔细阅读本协议。一旦您点击“同意”并继续，即视为您已充分理解并接受本协议的所有条款。</p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-3">2. 隐私数据收集</h2>
          <p>为了提供更好的领养服务，我们需要收集您的以下信息：</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>您的基本身份信息（姓名、联系方式）；</li>
            <li>您的居住环境照片及相关描述（仅用于领养审核）；</li>
            <li>您的养宠经验及偏好信息。</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-3">3. 领养行为准则</h2>
          <p>领养人应当承诺：</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>提供真实、准确的个人及环境信息；</li>
            <li>在领养后对宠物负责，不弃养、不虐待；</li>
            <li>配合救助方进行定期的回访（线上或线下）。</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-gray-900 mb-3">4. 免责声明</h2>
          <p>PawsHome 作为一个公益领养平台，仅提供信息撮合服务。宠物健康状况由发布方（救助站或原主人）负责说明。平台不承担因宠物行为或健康原因产生的直接或间接法律责任。</p>
        </section>

        <div className="pt-10 pb-6 text-center text-xs text-gray-400">
          <p>最近更新日期：2024年3月20日</p>
          <p>PawsHome 团队 敬上</p>
        </div>
      </main>
      
      <footer className="p-6">
        <button 
          onClick={onBack}
          className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
          我已阅读并返回
        </button>
      </footer>
    </div>
  );
};

export default PrivacyPolicy;
