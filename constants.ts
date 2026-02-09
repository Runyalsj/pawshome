
import { Pet, PetCategory, Message } from './types';

export const MOCK_PETS: Pet[] = [
  {
    id: '1',
    name: 'Luna',
    category: PetCategory.DOG,
    breed: '比格犬',
    age: '2岁',
    gender: 'female',
    distance: '1.2km',
    images: [
      'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?q=80&w=600',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?q=80&w=600',
      'https://images.unsplash.com/photo-1591160674255-fc8b9f7ed2ee?q=80&w=600'
    ],
    isNew: true,
    weight: '12 公斤',
    location: '上海市 浦东新区',
    description: 'Luna 是一只非常活泼的比格犬，喜欢户外运动。性格非常开朗，能够和家里的其他宠物相处得很好。',
    characteristics: ['性格温顺', '活泼好动', '亲近儿童', '受过训练'],
    health: { vaccinated: true, neutered: true, chipped: true },
    owner: { name: 'Sarah Chen', avatar: 'https://i.pravatar.cc/150?u=sarah', role: '现任主人' }
  },
  {
    id: '2',
    name: 'Max',
    category: PetCategory.CAT,
    breed: '英短蓝猫',
    age: '1岁',
    gender: 'male',
    distance: '0.5km',
    images: [
      'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=600',
      'https://images.unsplash.com/photo-1573865526739-10659fec78a5?q=80&w=600'
    ],
    weight: '5 公斤',
    location: '上海市 静安区',
    description: 'Max 是一只文静的英国短毛猫。它不怎么吵闹，最喜欢在午后阳光下睡觉。',
    characteristics: ['安静乖巧', '粘人'],
    health: { vaccinated: true, neutered: true, chipped: false },
    owner: { name: 'Li Wei', avatar: 'https://i.pravatar.cc/150?u=li', role: '寄养家庭' }
  },
  {
    id: '3',
    name: 'Charlie',
    category: PetCategory.RABBIT,
    breed: '垂耳兔',
    age: '6个月',
    gender: 'male',
    distance: '1.8km',
    images: [
      'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?q=80&w=600'
    ],
    weight: '2 公斤',
    location: '上海市 徐汇区',
    description: 'Charlie 非常可爱，喜欢吃胡萝卜。由于原主人搬家无法继续照顾。',
    characteristics: ['胆小', '温顺'],
    health: { vaccinated: false, neutered: false, chipped: false },
    owner: { name: 'Wang Ran', avatar: 'https://i.pravatar.cc/150?u=wang', role: '志愿者' }
  },
  {
    id: '4',
    name: 'Bella',
    category: PetCategory.DOG,
    breed: '金毛',
    age: '3岁',
    gender: 'female',
    distance: '2.1km',
    images: [
      'https://images.unsplash.com/photo-1552053831-71594a27632d?q=80&w=600',
      'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?q=80&w=600'
    ],
    weight: '28 公斤',
    location: '上海市 黄浦区',
    description: 'Bella 是一只成熟稳重的金毛，受过专业训练，是完美的家庭伴侣。',
    characteristics: ['极其聪明', '待人真诚', '喜欢玩水'],
    health: { vaccinated: true, neutered: true, chipped: true },
    owner: { name: 'Sarah Chen', avatar: 'https://i.pravatar.cc/150?u=sarah', role: '现任主人' }
  }
];

export const MOCK_MESSAGES: Message[] = [
  {
    id: 'm1',
    sender: '阳光小动物救助站',
    avatar: 'https://i.pravatar.cc/150?u=shelter',
    lastMessage: '巴迪现在可以预约线下见面了，您看本周六方便吗？',
    time: '上午 10:30',
    unread: true
  },
  {
    id: 'm2',
    sender: '莎拉 (寄养家庭)',
    avatar: 'https://i.pravatar.cc/150?u=sarah',
    lastMessage: '非常感谢您的申请！我已经收到您的领养资料了，正在审核中。',
    time: '上午 09:15',
    unread: true
  },
  {
    id: 'm3',
    sender: '萌宠之家领养中心',
    avatar: 'https://i.pravatar.cc/150?u=center',
    lastMessage: '关于领养协议，这里有一些细节需要和您确认。',
    time: '昨天',
    unread: false
  }
];

export const CATEGORIES = [
  { id: PetCategory.ALL, icon: 'pets' },
  { id: PetCategory.CAT, icon: 'pets' },
  { id: PetCategory.DOG, icon: 'pets' },
  { id: PetCategory.RABBIT, icon: 'pets' },
  { id: PetCategory.BIRD, icon: 'flutter_dash' }
];
