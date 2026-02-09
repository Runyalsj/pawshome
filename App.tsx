
import React, { useState, useEffect } from 'react';
import { Page, Pet, Message, UserProfile, Owner, ChatMessage } from './types';
import { MOCK_MESSAGES, MOCK_PETS } from './constants';
import { supabase } from './services/supabase';
import { authService } from './services/authService';
import { petService } from './services/petService';
import { favoriteService } from './services/favoriteService';
import { adoptionService } from './services/adoptionService';
import { messageService } from './services/messageService';
import { userService } from './services/userService';
import Splash from './pages/Splash';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import PetDetails from './pages/PetDetails';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import Favorites from './pages/Favorites';
import AdoptionForm from './pages/AdoptionForm';
import ChatBot from './pages/ChatBot';
import PrivacyPolicy from './pages/PrivacyPolicy';
import ForgotPassword from './pages/ForgotPassword';
import Publish from './pages/Publish';
import AdoptionList from './pages/AdoptionList';
import AdoptionRecords from './pages/AdoptionRecords';
import HelpFeedback from './pages/HelpFeedback';
import Recommend from './pages/Recommend';
import EditProfile from './pages/EditProfile';
import VerificationCenter from './pages/VerificationCenter';
import LevelDetails from './pages/LevelDetails';
import PublicProfile from './pages/PublicProfile';
import ChatWindow from './pages/ChatWindow';
import SystemMessages from './pages/SystemMessages';
import Settings from './pages/Settings';
import SettingsPassword from './pages/SettingsPassword';
import SettingsNotifications from './pages/SettingsNotifications';
import SettingsAbout from './pages/SettingsAbout';
import MyPublish from './pages/MyPublish';
import ReceivedApplications from './pages/ReceivedApplications';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('splash');
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [selectedOwner, setSelectedOwner] = useState<Owner | null>(null);
  const [activeChatPartner, setActiveChatPartner] = useState<Owner | null>(null);
  const [showChatBot, setShowChatBot] = useState(false);
  const [prevPage, setPrevPage] = useState<Page>('login');

  // 认证状态
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // 全局状态
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [appliedPetIds, setAppliedPetIds] = useState<string[]>([]);
  const [adoptedPetIds, setAdoptedPetIds] = useState<string[]>([]);
  const [offlinePetIds, setOfflinePetIds] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [systemMessages, setSystemMessages] = useState<Message[]>([
    {
      id: 'sys-init',
      sender: '系统通知',
      avatar: '',
      lastMessage: '欢迎加入 PawsHome！完善资料可以提高领养成功率。',
      time: '昨天',
      unread: true,
      isSystem: true
    }
  ]);

  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: '新用户',
    avatar: 'https://i.pravatar.cc/150?u=me',
    bio: '',
    isVerified: false,
    level: 1,
    points: 0,
    nextLevelPoints: 500
  });

  // 启动时立即检查认证状态
  useEffect(() => {
    // 检查初始认证状态
    const checkAuth = async () => {
      try {
        const user = await authService.getCurrentUser();
        if (user) {
          setIsAuthenticated(true);
          loadUserData();
          setCurrentPage('home');
        } else {
          setCurrentPage('login');
        }
      } catch (error) {
        console.error('认证检查失败:', error);
        setCurrentPage('login');
      } finally {
        setIsLoading(false);
      }
    };

    // 立即检查认证状态
    checkAuth();

    // 设置认证状态监听器
    const { data: { subscription } } = authService.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        setIsAuthenticated(true);
        loadUserData();
        setCurrentPage('home');
      } else if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        resetUserData();
        setCurrentPage('login');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // 加载用户数据
  const loadUserData = async () => {
    try {
      // 加载用户资料
      const profile = await userService.getMyProfile();
      if (profile) {
        setUserProfile(profile);
      }

      // 加载收藏列表
      const favIds = await favoriteService.getFavoriteIds();
      setFavoriteIds(favIds);

      // 加载申请列表
      const appIds = await adoptionService.getAppliedPetIds();
      setAppliedPetIds(appIds);

      // 加载消息列表
      const conversations = await messageService.getConversations();
      if (conversations.length > 0) {
        setMessages(conversations);
      }

      // 加载系统通知
      const notifications = await messageService.getSystemNotifications();
      if (notifications.length > 0) {
        setSystemMessages(notifications);
      }
    } catch (error) {
      console.error('加载用户数据失败:', error);
    }
  };

  // 重置用户数据
  const resetUserData = () => {
    setFavoriteIds([]);
    setAppliedPetIds([]);
    setMessages(MOCK_MESSAGES);
    setUserProfile({
      name: '新用户',
      avatar: 'https://i.pravatar.cc/150?u=me',
      bio: '',
      isVerified: false,
      level: 1,
      points: 0,
      nextLevelPoints: 500
    });
  };

  // 登录处理
  const handleLogin = async () => {
    setIsAuthenticated(true);
    await loadUserData();
    setCurrentPage('home');
  };

  // 登出处理
  const handleLogout = async () => {
    try {
      await authService.signOut();
      setIsAuthenticated(false);
      resetUserData();
      setCurrentPage('login');
    } catch (error) {
      console.error('登出失败:', error);
    }
  };

  const toggleFavorite = async (petId: string) => {
    if (!isAuthenticated) {
      setCurrentPage('login');
      return;
    }

    // 乐观更新 UI
    setFavoriteIds(prev =>
      prev.includes(petId)
        ? prev.filter(id => id !== petId)
        : [...prev, petId]
    );

    // 同步到数据库
    try {
      await favoriteService.toggleFavorite(petId);
    } catch (error) {
      // 如果失败，回滚
      setFavoriteIds(prev =>
        prev.includes(petId)
          ? prev.filter(id => id !== petId)
          : [...prev, petId]
      );
    }
  };

  const addSystemNotification = (title: string, content: string) => {
    const newMessage: Message = {
      id: `sys-${Date.now()}`,
      sender: title,
      avatar: '',
      lastMessage: content,
      time: '刚刚',
      unread: true,
      isSystem: true
    };
    setSystemMessages(prev => [newMessage, ...prev]);
  };

  const handleApplySuccess = async () => {
    if (selectedPet) {
      setAppliedPetIds(prev => Array.from(new Set([...prev, selectedPet.id])));
      addSystemNotification('领养申请', `您对 ${selectedPet.name} 的领养申请已提交成功！`);
    }
    setCurrentPage('adoption_list');
  };

  const navigateToDetails = (pet: Pet) => {
    setSelectedPet(pet);
    setCurrentPage('details');
  };

  const handleViewOwner = (owner: Owner) => {
    setSelectedOwner(owner);
    setPrevPage(currentPage);
    setCurrentPage('public_profile');
  };

  const handleStartChat = (owner: Owner) => {
    setActiveChatPartner(owner);
    setCurrentPage('chat_window');
  };

  const handleClearAllUnread = () => {
    setMessages(prev => prev.map(m => ({ ...m, unread: false })));
    setSystemMessages(prev => prev.map(m => ({ ...m, unread: false })));
  };

  // 显示启动页
  if (currentPage === 'splash') {
    return <Splash />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'splash': return <Splash />;
      case 'login': return <Login onLogin={handleLogin} onRegister={() => setCurrentPage('register')} onPrivacy={() => setCurrentPage('privacy')} onForgot={() => setCurrentPage('forgot_password')} />;
      case 'register': return <Register onBack={() => setCurrentPage('login')} onPrivacy={() => setCurrentPage('privacy')} />;
      case 'privacy': return <PrivacyPolicy onBack={() => setCurrentPage('login')} />;
      case 'forgot_password': return <ForgotPassword onBack={() => setCurrentPage('login')} />;
      case 'home': return <Home onSelectPet={navigateToDetails} onNavigate={setCurrentPage} favoriteIds={favoriteIds} onToggleFavorite={toggleFavorite} unreadCount={messages.filter(m => m.unread).length + systemMessages.filter(s => s.unread).length} userAvatar={userProfile.avatar} adoptedPetIds={adoptedPetIds} offlinePetIds={offlinePetIds} />;
      case 'details': return selectedPet ? <PetDetails pet={selectedPet} onBack={() => setCurrentPage('home')} onApply={() => setCurrentPage('form')} onViewOwner={() => handleViewOwner(selectedPet.owner)} onChat={() => handleStartChat(selectedPet.owner)} isFavorited={favoriteIds.includes(selectedPet.id)} onToggleFavorite={() => toggleFavorite(selectedPet.id)} /> : null;
      case 'form': return <AdoptionForm onBack={() => setCurrentPage('details')} onFinish={handleApplySuccess} petId={selectedPet?.id} petName={selectedPet?.name} onNotify={addSystemNotification} />;
      case 'publish': return <Publish onBack={() => setCurrentPage('profile')} onFinish={() => setCurrentPage('home')} onNotify={addSystemNotification} />;
      case 'chat_window': return activeChatPartner ? <ChatWindow partner={activeChatPartner} onBack={() => setCurrentPage('messages')} onUpdateLastMessage={(text) => { setMessages(prev => prev.map(m => m.sender === activeChatPartner.name ? { ...m, lastMessage: text, unread: false, time: '刚刚' } : m)); }} onViewPartnerProfile={() => handleViewOwner(activeChatPartner)} /> : null;
      case 'messages': return <Messages onNavigate={setCurrentPage} messages={messages} systemMessages={systemMessages} onOpenChat={(msg) => handleStartChat({ name: msg.sender, avatar: msg.avatar, role: '用户' })} onMarkAsRead={(id) => setMessages(prev => prev.map(m => m.id === id ? { ...m, unread: false } : m))} onClearAllUnread={handleClearAllUnread} onOpenSystemMessages={() => setCurrentPage('system_messages')} />;
      case 'system_messages': return <SystemMessages messages={systemMessages} onBack={() => setCurrentPage('messages')} onMarkAsRead={(id) => setSystemMessages(prev => prev.map(m => m.id === id ? { ...m, unread: false } : m))} onNavigate={setCurrentPage} />;
      case 'favorites': return <Favorites onNavigate={setCurrentPage} onSelectPet={navigateToDetails} onBack={() => setCurrentPage('home')} favoriteIds={favoriteIds} appliedPetIds={appliedPetIds} onToggleFavorite={toggleFavorite} />;
      case 'adoption_list': return <AdoptionList onBack={() => setCurrentPage('profile')} appliedPetIds={appliedPetIds} />;
      case 'adoption_records': return <AdoptionRecords onBack={() => setCurrentPage('profile')} />;
      case 'profile': return <Profile onNavigate={setCurrentPage} favoriteCount={favoriteIds.length} appliedCount={appliedPetIds.length} onLogout={handleLogout} userProfile={userProfile} />;
      case 'settings': return <Settings onNavigate={setCurrentPage} onBack={() => setCurrentPage('profile')} onLogout={handleLogout} />;
      case 'settings_password': return <SettingsPassword onBack={() => setCurrentPage('settings')} />;
      case 'settings_notifications': return <SettingsNotifications onBack={() => setCurrentPage('settings')} />;
      case 'settings_about': return <SettingsAbout onBack={() => setCurrentPage('settings')} />;
      case 'edit_profile': return <EditProfile profile={userProfile} onBack={() => setCurrentPage('profile')} onSave={(newProfile) => { setUserProfile(newProfile); setCurrentPage('profile'); }} />;
      case 'public_profile': return selectedOwner ? <PublicProfile owner={selectedOwner} onBack={() => setCurrentPage(prevPage === 'chat_window' ? 'chat_window' : 'details')} onSelectPet={navigateToDetails} onChat={() => handleStartChat(selectedOwner)} /> : null;
      case 'verification_center': return <VerificationCenter onBack={() => setCurrentPage('profile')} isVerified={userProfile.isVerified} />;
      case 'level_details': return <LevelDetails onBack={() => setCurrentPage('profile')} profile={userProfile} />;
      case 'help_feedback': return <HelpFeedback onBack={() => setCurrentPage('profile')} />;
      case 'recommend': return <Recommend onBack={() => setCurrentPage('profile')} />;
      case 'my_publish': return <MyPublish onBack={() => setCurrentPage('profile')} onSelectPet={navigateToDetails} />;
      case 'received_applications': return <ReceivedApplications onBack={() => setCurrentPage('profile')} onNotify={addSystemNotification} onAdopt={(petId) => setAdoptedPetIds(prev => [...prev, petId])} />;
      default: return <Login onLogin={handleLogin} onRegister={() => setCurrentPage('register')} onPrivacy={() => setCurrentPage('privacy')} onForgot={() => setCurrentPage('forgot_password')} />;
    }
  };

  return (
    <div className="max-w-[480px] mx-auto min-h-screen bg-white shadow-2xl relative overflow-x-hidden">
      {renderPage()}
      {showChatBot && <ChatBot onClose={() => setShowChatBot(false)} />}
    </div>
  );
};

export default App;
