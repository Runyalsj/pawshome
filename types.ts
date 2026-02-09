
export enum PetCategory {
  ALL = '全部',
  CAT = '猫咪',
  DOG = '狗狗',
  RABBIT = '兔子',
  BIRD = '鸟类'
}

export interface Owner {
  name: string;
  avatar: string;
  role: string;
}

export interface Pet {
  id: string;
  name: string;
  category: PetCategory;
  breed: string;
  age: string;
  gender: 'male' | 'female';
  distance: string;
  images: string[];
  isNew?: boolean;
  weight?: string;
  location: string;
  description: string;
  characteristics: string[];
  health: {
    vaccinated: boolean;
    neutered: boolean;
    chipped: boolean;
  };
  owner: Owner;
}

export interface Message {
  id: string;
  sender: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: boolean;
  isSystem?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'partner';
  text?: string;
  image?: string;
  time: string;
}

export interface UserProfile {
  name: string;
  avatar: string;
  bio: string;
  isVerified: boolean;
  level: number;
  points: number;
  nextLevelPoints: number;
}

export type Page =
  | 'splash'
  | 'login'
  | 'register'
  | 'home'
  | 'details'
  | 'messages'
  | 'profile'
  | 'favorites'
  | 'form'
  | 'privacy'
  | 'forgot_password'
  | 'publish'
  | 'adoption_list'
  | 'adoption_records'
  | 'help_feedback'
  | 'recommend'
  | 'edit_profile'
  | 'verification_center'
  | 'level_details'
  | 'public_profile'
  | 'chat_window'
  | 'system_messages'
  | 'settings'
  | 'settings_password'
  | 'settings_notifications'
  | 'settings_about'
  | 'my_publish'
  | 'received_applications';
