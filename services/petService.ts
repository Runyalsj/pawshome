import { supabase, DbPet, PetCategory, Profile } from './supabase';
import { Pet, Owner } from '../types';

// 将数据库 Pet 转换为前端 Pet 类型
function transformPet(dbPet: DbPet & { owner?: Profile }): Pet {
    const owner: Owner = dbPet.owner ? {
        name: dbPet.owner.name,
        avatar: dbPet.owner.avatar,
        role: dbPet.owner.role
    } : {
        name: '未知',
        avatar: 'https://i.pravatar.cc/150?u=unknown',
        role: '用户'
    };

    return {
        id: dbPet.id,
        name: dbPet.name,
        category: dbPet.category as any,
        breed: dbPet.breed,
        age: dbPet.age,
        gender: dbPet.gender,
        distance: dbPet.distance,
        images: dbPet.images,
        isNew: dbPet.is_new,
        weight: dbPet.weight || undefined,
        location: dbPet.location,
        description: dbPet.description || '',
        characteristics: dbPet.characteristics,
        health: {
            vaccinated: dbPet.vaccinated,
            neutered: dbPet.neutered,
            chipped: dbPet.chipped
        },
        owner
    };
}

export const petService = {
    /**
     * 获取宠物列表
     */
    async getPets(category?: PetCategory): Promise<Pet[]> {
        let query = supabase
            .from('pets')
            .select(`
        *,
        owner:profiles!pets_owner_id_fkey(*)
      `)
            .eq('status', 'available')
            .order('created_at', { ascending: false });

        if (category && category !== '全部') {
            query = query.eq('category', category);
        }

        const { data, error } = await query;

        if (error) {
            console.error('获取宠物列表失败:', error);
            return [];
        }

        return (data || []).map(transformPet);
    },

    /**
     * 根据 ID 获取单个宠物
     */
    async getPetById(id: string): Promise<Pet | null> {
        const { data, error } = await supabase
            .from('pets')
            .select(`
        *,
        owner:profiles!pets_owner_id_fkey(*)
      `)
            .eq('id', id)
            .single();

        if (error) {
            console.error('获取宠物详情失败:', error);
            return null;
        }

        return transformPet(data);
    },

    /**
     * 发布新宠物
     */
    async createPet(petData: {
        name: string;
        category: PetCategory;
        breed: string;
        age: string;
        gender: 'male' | 'female';
        weight?: string;
        location: string;
        description?: string;
        characteristics?: string[];
        images: string[];
        vaccinated?: boolean;
        neutered?: boolean;
        chipped?: boolean;
    }): Promise<Pet | null> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('请先登录');

        const { data, error } = await supabase
            .from('pets')
            .insert({
                owner_id: user.id,
                name: petData.name,
                category: petData.category,
                breed: petData.breed,
                age: petData.age,
                gender: petData.gender,
                weight: petData.weight || null,
                location: petData.location,
                description: petData.description || '',
                characteristics: petData.characteristics || [],
                images: petData.images,
                vaccinated: petData.vaccinated || false,
                neutered: petData.neutered || false,
                chipped: petData.chipped || false
            })
            .select(`
        *,
        owner:profiles!pets_owner_id_fkey(*)
      `)
            .single();

        if (error) {
            console.error('发布宠物失败:', error);
            throw error;
        }

        return transformPet(data);
    },

    /**
     * 上传宠物图片到 Supabase Storage
     */
    async uploadPetImage(file: File): Promise<string> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('请先登录');

        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        const { error } = await supabase.storage
            .from('pet-images')
            .upload(fileName, file);

        if (error) {
            console.error('上传图片失败:', error);
            throw error;
        }

        const { data: { publicUrl } } = supabase.storage
            .from('pet-images')
            .getPublicUrl(fileName);

        return publicUrl;
    },

    /**
     * 批量上传图片
     */
    async uploadPetImages(files: File[]): Promise<string[]> {
        const urls = await Promise.all(files.map(file => this.uploadPetImage(file)));
        return urls;
    },

    /**
     * 搜索宠物
     */
    async searchPets(query: string): Promise<Pet[]> {
        const { data, error } = await supabase
            .from('pets')
            .select(`
        *,
        owner:profiles!pets_owner_id_fkey(*)
      `)
            .eq('status', 'available')
            .or(`name.ilike.%${query}%,breed.ilike.%${query}%,description.ilike.%${query}%`)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('搜索宠物失败:', error);
            return [];
        }

        return (data || []).map(transformPet);
    },

    /**
     * 获取用户发布的宠物
     */
    async getMyPets(): Promise<Pet[]> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return [];

        const { data, error } = await supabase
            .from('pets')
            .select(`
        *,
        owner:profiles!pets_owner_id_fkey(*)
      `)
            .eq('owner_id', user.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('获取我的宠物失败:', error);
            return [];
        }

        return (data || []).map(transformPet);
    }
};
