import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('⚠️ Supabase 配置缺失，请在 .env.local 中设置 VITE_SUPABASE_URL 和 VITE_SUPABASE_ANON_KEY');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 数据库类型定义
export type Profile = {
    id: string;
    name: string;
    phone: string | null;
    avatar: string;
    bio: string;
    role: string;
    is_verified: boolean;
    level: number;
    points: number;
    next_level_points: number;
    created_at: string;
    updated_at: string;
};

export type PetCategory = '全部' | '猫咪' | '狗狗' | '兔子' | '鸟类';
export type PetGender = 'male' | 'female';
export type PetStatus = 'available' | 'pending' | 'adopted';

export type DbPet = {
    id: string;
    owner_id: string;
    name: string;
    category: PetCategory;
    breed: string;
    age: string;
    gender: PetGender;
    weight: string | null;
    location: string;
    distance: string;
    description: string | null;
    characteristics: string[];
    images: string[];
    is_new: boolean;
    status: PetStatus;
    vaccinated: boolean;
    neutered: boolean;
    chipped: boolean;
    created_at: string;
    updated_at: string;
    // 关联的 owner profile
    owner?: Profile;
};

export type Favorite = {
    id: string;
    user_id: string;
    pet_id: string;
    created_at: string;
};

export type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type HousingType = 'apartment' | 'house';

export type AdoptionApplication = {
    id: string;
    applicant_id: string;
    pet_id: string;
    applicant_name: string;
    phone: string;
    occupation: string | null;
    housing: HousingType | null;
    has_garden: boolean;
    has_experience: boolean;
    experience_description: string | null;
    status: ApplicationStatus;
    notes: string | null;
    created_at: string;
    updated_at: string;
    // 关联
    pet?: DbPet;
};

export type Conversation = {
    id: string;
    participant1_id: string;
    participant2_id: string;
    last_message: string | null;
    last_message_at: string;
    created_at: string;
    // 关联
    participant1?: Profile;
    participant2?: Profile;
};

export type ChatMessage = {
    id: string;
    conversation_id: string;
    sender_id: string;
    content: string | null;
    image_url: string | null;
    is_read: boolean;
    created_at: string;
    sender?: Profile;
};

export type SystemNotification = {
    id: string;
    user_id: string;
    title: string;
    content: string;
    is_read: boolean;
    created_at: string;
};
