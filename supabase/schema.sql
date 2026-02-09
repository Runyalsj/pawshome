-- =====================================================
-- PawsHome Supabase Database Schema
-- 宠物领养平台数据库设计
-- =====================================================

-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. 用户资料表 (扩展 Supabase auth.users)
-- =====================================================
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    avatar TEXT DEFAULT 'https://i.pravatar.cc/150?u=default',
    bio TEXT DEFAULT '',
    role VARCHAR(50) DEFAULT '用户',
    is_verified BOOLEAN DEFAULT FALSE,
    level INTEGER DEFAULT 1,
    points INTEGER DEFAULT 0,
    next_level_points INTEGER DEFAULT 500,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 设置 RLS 策略
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "用户可查看所有资料" ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "用户只能更新自己的资料" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "用户可创建自己的资料" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- =====================================================
-- 2. 宠物表
-- =====================================================
CREATE TYPE pet_category AS ENUM ('全部', '猫咪', '狗狗', '兔子', '鸟类');
CREATE TYPE pet_gender AS ENUM ('male', 'female');
CREATE TYPE pet_status AS ENUM ('available', 'pending', 'adopted');

CREATE TABLE public.pets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    category pet_category NOT NULL DEFAULT '狗狗',
    breed VARCHAR(100) NOT NULL,
    age VARCHAR(50) NOT NULL,
    gender pet_gender NOT NULL DEFAULT 'male',
    weight VARCHAR(50),
    location VARCHAR(200) NOT NULL,
    distance VARCHAR(50) DEFAULT '1km',
    description TEXT,
    characteristics TEXT[] DEFAULT '{}',
    images TEXT[] NOT NULL DEFAULT '{}',
    is_new BOOLEAN DEFAULT TRUE,
    status pet_status DEFAULT 'available',
    -- 健康信息
    vaccinated BOOLEAN DEFAULT FALSE,
    neutered BOOLEAN DEFAULT FALSE,
    chipped BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 设置 RLS 策略
ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "任何人可查看可领养宠物" ON public.pets
    FOR SELECT USING (status = 'available' OR owner_id = auth.uid());

CREATE POLICY "用户可发布宠物" ON public.pets
    FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "主人可更新自己的宠物" ON public.pets
    FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "主人可删除自己的宠物" ON public.pets
    FOR DELETE USING (auth.uid() = owner_id);

-- 创建索引
CREATE INDEX idx_pets_category ON public.pets(category);
CREATE INDEX idx_pets_status ON public.pets(status);
CREATE INDEX idx_pets_owner ON public.pets(owner_id);

-- =====================================================
-- 3. 收藏表
-- =====================================================
CREATE TABLE public.favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, pet_id)
);

-- 设置 RLS 策略
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "用户可查看自己的收藏" ON public.favorites
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "用户可添加收藏" ON public.favorites
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "用户可删除自己的收藏" ON public.favorites
    FOR DELETE USING (auth.uid() = user_id);

-- 创建索引
CREATE INDEX idx_favorites_user ON public.favorites(user_id);
CREATE INDEX idx_favorites_pet ON public.favorites(pet_id);

-- =====================================================
-- 4. 领养申请表
-- =====================================================
CREATE TYPE application_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');
CREATE TYPE housing_type AS ENUM ('apartment', 'house');

CREATE TABLE public.adoption_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    applicant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
    -- 申请人信息
    applicant_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    occupation VARCHAR(100),
    -- 居住条件
    housing housing_type,
    has_garden BOOLEAN DEFAULT FALSE,
    -- 养宠经验
    has_experience BOOLEAN DEFAULT FALSE,
    experience_description TEXT,
    -- 状态
    status application_status DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 设置 RLS 策略
ALTER TABLE public.adoption_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "申请人可查看自己的申请" ON public.adoption_applications
    FOR SELECT USING (auth.uid() = applicant_id);

CREATE POLICY "宠物主人可查看收到的申请" ON public.adoption_applications
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.pets 
            WHERE pets.id = adoption_applications.pet_id 
            AND pets.owner_id = auth.uid()
        )
    );

CREATE POLICY "用户可提交申请" ON public.adoption_applications
    FOR INSERT WITH CHECK (auth.uid() = applicant_id);

CREATE POLICY "宠物主人可更新申请状态" ON public.adoption_applications
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.pets 
            WHERE pets.id = adoption_applications.pet_id 
            AND pets.owner_id = auth.uid()
        )
    );

-- 创建索引
CREATE INDEX idx_applications_applicant ON public.adoption_applications(applicant_id);
CREATE INDEX idx_applications_pet ON public.adoption_applications(pet_id);
CREATE INDEX idx_applications_status ON public.adoption_applications(status);

-- =====================================================
-- 5. 消息会话表
-- =====================================================
CREATE TABLE public.conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    participant1_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    participant2_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    last_message TEXT,
    last_message_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(participant1_id, participant2_id)
);

-- 设置 RLS 策略
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "参与者可查看会话" ON public.conversations
    FOR SELECT USING (auth.uid() = participant1_id OR auth.uid() = participant2_id);

CREATE POLICY "用户可创建会话" ON public.conversations
    FOR INSERT WITH CHECK (auth.uid() = participant1_id OR auth.uid() = participant2_id);

CREATE POLICY "参与者可更新会话" ON public.conversations
    FOR UPDATE USING (auth.uid() = participant1_id OR auth.uid() = participant2_id);

-- 创建索引
CREATE INDEX idx_conversations_p1 ON public.conversations(participant1_id);
CREATE INDEX idx_conversations_p2 ON public.conversations(participant2_id);

-- =====================================================
-- 6. 聊天消息表
-- =====================================================
CREATE TABLE public.chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content TEXT,
    image_url TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 设置 RLS 策略
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "会话参与者可查看消息" ON public.chat_messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.conversations 
            WHERE conversations.id = chat_messages.conversation_id 
            AND (conversations.participant1_id = auth.uid() OR conversations.participant2_id = auth.uid())
        )
    );

CREATE POLICY "用户可发送消息" ON public.chat_messages
    FOR INSERT WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "接收者可标记已读" ON public.chat_messages
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.conversations 
            WHERE conversations.id = chat_messages.conversation_id 
            AND (conversations.participant1_id = auth.uid() OR conversations.participant2_id = auth.uid())
        )
    );

-- 创建索引
CREATE INDEX idx_chat_messages_conversation ON public.chat_messages(conversation_id);
CREATE INDEX idx_chat_messages_sender ON public.chat_messages(sender_id);
CREATE INDEX idx_chat_messages_created ON public.chat_messages(created_at);

-- =====================================================
-- 7. 系统通知表
-- =====================================================
CREATE TABLE public.system_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 设置 RLS 策略
ALTER TABLE public.system_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "用户可查看自己的通知" ON public.system_notifications
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "用户可更新自己的通知" ON public.system_notifications
    FOR UPDATE USING (auth.uid() = user_id);

-- 系统可创建通知 (通过 service_role)
CREATE POLICY "服务可创建通知" ON public.system_notifications
    FOR INSERT WITH CHECK (true);

-- 创建索引
CREATE INDEX idx_notifications_user ON public.system_notifications(user_id);
CREATE INDEX idx_notifications_read ON public.system_notifications(is_read);

-- =====================================================
-- 触发器：自动更新 updated_at
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pets_updated_at
    BEFORE UPDATE ON public.pets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at
    BEFORE UPDATE ON public.adoption_applications
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 触发器：新用户注册时自动创建 profile
-- =====================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, name, phone)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', '新用户'),
        COALESCE(NEW.phone, NEW.raw_user_meta_data->>'phone', '')
    );
    
    -- 创建欢迎通知
    INSERT INTO public.system_notifications (user_id, title, content)
    VALUES (
        NEW.id,
        '欢迎加入 PawsHome！',
        '感谢您注册 PawsHome！完善资料可以提高领养成功率。'
    );
    
    RETURN NEW;
END;
$$ language 'plpgsql' SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- 存储桶配置 (需要在 Supabase Dashboard 中创建)
-- =====================================================
-- 需要创建以下存储桶:
-- 1. pet-images - 宠物图片
-- 2. avatars - 用户头像

-- =====================================================
-- 初始化种子数据 (可选)
-- =====================================================
-- 这些数据将在创建第一个用户后由应用程序插入
