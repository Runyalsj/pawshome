
import React from 'react';

const Splash: React.FC = () => {
  return (
    <div className="flex flex-col h-screen w-full items-center justify-center bg-[#FBF9F1] px-10 relative overflow-hidden">
      <div className="absolute top-[10%] -left-20 w-80 h-80 bg-blue-100/30 blur-[100px] rounded-full"></div>
      <div className="absolute bottom-[20%] -right-20 w-96 h-96 bg-primary/20 blur-[120px] rounded-full"></div>
      
      <div className="relative z-10 w-full flex flex-col items-center">
        <div className="relative w-full max-w-[280px] aspect-[4/5] flex items-center justify-center mb-16">
          <div className="absolute inset-0 border border-black/5 rounded-[40px] transform -rotate-3 bg-white/30 backdrop-blur-sm"></div>
          <div className="absolute inset-0 border border-black/5 rounded-[40px] transform rotate-2 bg-white/20"></div>
          <div 
            className="relative z-10 w-[85%] h-[85%] bg-center bg-no-repeat bg-contain" 
            style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=400)' }}
          />
        </div>
        
        <div className="text-center space-y-4">
          <h1 className="text-[36px] font-bold tracking-[0.15em] text-gray-800">宠爱领养</h1>
          <div className="flex items-center justify-center space-x-3">
            <div className="h-[1px] w-8 bg-gray-200"></div>
            <div className="w-1.5 h-1.5 rotate-45 border border-gray-300"></div>
            <div className="h-[1px] w-8 bg-gray-200"></div>
          </div>
          <p className="text-gray-400 text-sm font-light tracking-[0.3em] mt-8 uppercase">让每一份爱都有家</p>
        </div>
      </div>
      
      <div className="mt-20 flex items-end space-x-1.5 h-4">
        <div className="w-[2px] h-full bg-primary/40 rounded-full animate-bounce"></div>
        <div className="w-[2px] h-[60%] bg-primary/20 rounded-full animate-bounce [animation-delay:0.2s]"></div>
        <div className="w-[2px] h-[30%] bg-primary/10 rounded-full animate-bounce [animation-delay:0.4s]"></div>
      </div>
    </div>
  );
};

export default Splash;
