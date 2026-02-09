import { supabase, Profile } from './supabase';
import { UserProfile, Owner } from '../types';

// 将数据库 Profile 转换为前端 UserProfile 类型
function transformProfile(profile: Profile): UserProfile {
    return {
        name: profile.name,
        avatar: profile.avatar,
        bio: profile.bio,
        isVerified: profile.is_verified,
        level: profile.level,
        points: profile.points,
        nextLevelPoints: profile.next_level_points
    };
}

export const userService = {
    /**
     * 获取当前用户资料
     */
    async getMyProfile(): Promise<UserProfile | null> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return null;

        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (error) {
            console.error('获取用户资料失败:', error);
            return null;
        }

        return transformProfile(data);
    },

    /**
     * 根据 ID 获取用户资料
     */
    async getProfileById(userId: string): Promise<Profile | null> {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (error) {
            console.error('获取用户资料失败:', error);
            return null;
        }

        return data;
    },

    /**
     * 更新用户资料
     */
    async updateProfile(updates: Partial<{
        name: string;
        bio: string;
        phone: string;
    }>): Promise<UserProfile | null> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('请先登录');

        const { data, error } = await supabase
            .from('profiles')
            .update(updates)
            .eq('id', user.id)
            .select()
            .single();

        if (error) {
            console.error('更新用户资料失败:', error);
            throw error;
        }

        return transformProfile(data);
    },

    /**
     * 上传头像
     */
    async uploadAvatar(file: File): Promise<string> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('请先登录');

        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/avatar.${fileExt}`;

        // 先删除旧头像
        await supabase.storage
            .from('avatars')
            .remove([fileName]);

        // 上传新头像
        const { error } = await supabase.storage
            .from('avatars')
            .upload(fileName, file, { upsert: true });

        if (error) {
            console.error('上传头像失败:', error);
            throw error;
        }

        const { data: { publicUrl } } = supabase.storage
            .from('avatars')
            .getPublicUrl(fileName);

        // 更新 profile 中的头像 URL
        await supabase
            .from('profiles')
            .update({ avatar: publicUrl })
            .eq('id', user.id);

        return publicUrl;
    },

    /**
     * 增加积分
     */
    async addPoints(points: number): Promise<void> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const profile = await this.getMyProfile();
        if (!profile) return;

        const newPoints = profile.points + points;
        let newLevel = profile.level;
        let newNextLevelPoints = profile.nextLevelPoints;

        // 检查是否升级
        while (newPoints >= newNextLevelPoints) {
            newLevel++;
            newNextLevelPoints = Math.floor(newNextLevelPoints * 1.5);
        }

        await supabase
            .from('profiles')
            .update({
                points: newPoints,
                level: newLevel,
                next_level_points: newNextLevelPoints
            })
            .eq('id', user.id);
    },

    /**
     * 提交实名认证
     */
    async submitVerification(data: {
        realName: string;
        idNumber: string;
    }): Promise<boolean> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('请先登录');

        // 在实际应用中，这里应该调用第三方实名认证 API
        // 这里简化处理，直接标记为已认证
        const { error } = await supabase
            .from('profiles')
            .update({ is_verified: true })
            .eq('id', user.id);

        if (error) {
            console.error('提交认证失败:', error);
            return false;
        }

        return true;
    },

    /**
     * 获取 Owner 信息 (用于宠物详情页)
     */
    async getOwnerInfo(userId: string): Promise<Owner | null> {
        const profile = await this.getProfileById(userId);
        if (!profile) return null;

        return {
            name: profile.name,
            avatar: profile.avatar,
            role: profile.role
        };
    }
};
