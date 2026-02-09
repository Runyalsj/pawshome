import { supabase, Favorite } from './supabase';
import { Pet } from '../types';
import { petService } from './petService';

export const favoriteService = {
    /**
     * 获取用户收藏的宠物 ID 列表
     */
    async getFavoriteIds(): Promise<string[]> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return [];

        const { data, error } = await supabase
            .from('favorites')
            .select('pet_id')
            .eq('user_id', user.id);

        if (error) {
            console.error('获取收藏列表失败:', error);
            return [];
        }

        return (data || []).map(f => f.pet_id);
    },

    /**
     * 获取用户收藏的宠物列表
     */
    async getFavoritePets(): Promise<Pet[]> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return [];

        const { data, error } = await supabase
            .from('favorites')
            .select(`
        pet_id,
        pets!inner(
          *,
          owner:profiles!pets_owner_id_fkey(*)
        )
      `)
            .eq('user_id', user.id);

        if (error) {
            console.error('获取收藏宠物失败:', error);
            return [];
        }

        // 这里需要手动转换，因为返回结构是嵌套的
        const pets: Pet[] = [];
        for (const item of data || []) {
            const pet = await petService.getPetById(item.pet_id);
            if (pet) pets.push(pet);
        }

        return pets;
    },

    /**
     * 添加收藏
     */
    async addFavorite(petId: string): Promise<boolean> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('请先登录');

        const { error } = await supabase
            .from('favorites')
            .insert({
                user_id: user.id,
                pet_id: petId
            });

        if (error) {
            // 如果是重复键错误，说明已经收藏过了
            if (error.code === '23505') {
                return true;
            }
            console.error('添加收藏失败:', error);
            return false;
        }

        return true;
    },

    /**
     * 取消收藏
     */
    async removeFavorite(petId: string): Promise<boolean> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('请先登录');

        const { error } = await supabase
            .from('favorites')
            .delete()
            .eq('user_id', user.id)
            .eq('pet_id', petId);

        if (error) {
            console.error('取消收藏失败:', error);
            return false;
        }

        return true;
    },

    /**
     * 切换收藏状态
     */
    async toggleFavorite(petId: string): Promise<boolean> {
        const favoriteIds = await this.getFavoriteIds();
        const isFavorited = favoriteIds.includes(petId);

        if (isFavorited) {
            return this.removeFavorite(petId);
        } else {
            return this.addFavorite(petId);
        }
    },

    /**
     * 检查是否已收藏
     */
    async isFavorited(petId: string): Promise<boolean> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return false;

        const { data, error } = await supabase
            .from('favorites')
            .select('id')
            .eq('user_id', user.id)
            .eq('pet_id', petId)
            .single();

        if (error) return false;
        return !!data;
    }
};
