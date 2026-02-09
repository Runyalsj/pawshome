import { supabase, AdoptionApplication, HousingType } from './supabase';
import { petService } from './petService';
import { Pet } from '../types';

export interface ApplicationFormData {
    petId: string;
    applicantName: string;
    phone: string;
    occupation?: string;
    housing?: HousingType;
    hasGarden?: boolean;
    hasExperience?: boolean;
    experienceDescription?: string;
}

export interface ApplicationWithPet extends Omit<AdoptionApplication, 'pet'> {
    pet?: Pet;
}

export const adoptionService = {
    /**
     * 提交领养申请
     */
    async submitApplication(formData: ApplicationFormData): Promise<AdoptionApplication | null> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('请先登录');

        const { data, error } = await supabase
            .from('adoption_applications')
            .insert({
                applicant_id: user.id,
                pet_id: formData.petId,
                applicant_name: formData.applicantName,
                phone: formData.phone,
                occupation: formData.occupation || null,
                housing: formData.housing || null,
                has_garden: formData.hasGarden || false,
                has_experience: formData.hasExperience || false,
                experience_description: formData.experienceDescription || null
            })
            .select()
            .single();

        if (error) {
            console.error('提交申请失败:', error);
            throw error;
        }

        return data;
    },

    /**
     * 获取我的申请列表
     */
    async getMyApplications(): Promise<ApplicationWithPet[]> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return [];

        const { data, error } = await supabase
            .from('adoption_applications')
            .select('*')
            .eq('applicant_id', user.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('获取申请列表失败:', error);
            return [];
        }

        // 获取关联的宠物信息
        const applicationsWithPets: ApplicationWithPet[] = [];
        for (const app of data || []) {
            const pet = await petService.getPetById(app.pet_id);
            applicationsWithPets.push({
                ...app,
                pet: pet || undefined
            });
        }

        return applicationsWithPets;
    },

    /**
     * 获取已申请的宠物 ID 列表
     */
    async getAppliedPetIds(): Promise<string[]> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return [];

        const { data, error } = await supabase
            .from('adoption_applications')
            .select('pet_id')
            .eq('applicant_id', user.id);

        if (error) {
            console.error('获取申请列表失败:', error);
            return [];
        }

        return (data || []).map(a => a.pet_id);
    },

    /**
     * 检查是否已申请某宠物
     */
    async hasApplied(petId: string): Promise<boolean> {
        const appliedIds = await this.getAppliedPetIds();
        return appliedIds.includes(petId);
    },

    /**
     * 获取宠物收到的申请 (宠物主人使用)
     */
    async getApplicationsForPet(petId: string): Promise<AdoptionApplication[]> {
        const { data, error } = await supabase
            .from('adoption_applications')
            .select('*')
            .eq('pet_id', petId)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('获取宠物申请失败:', error);
            return [];
        }

        return data || [];
    },

    /**
     * 获取我收到的申请 (作为宠物主人)
     */
    async getReceivedApplications(): Promise<any[]> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return [];

        // 先获取我发布的所有宠物 ID
        const { data: myPets, error: petsError } = await supabase
            .from('pets')
            .select('id')
            .eq('owner_id', user.id);

        if (petsError) {
            console.error('获取我的宠物错误:', petsError);
            return [];
        }

        const petIds = myPets.map(p => p.id);

        if (petIds.length === 0) return [];

        // 获取这些宠物的申请
        const { data, error } = await supabase
            .from('adoption_applications')
            .select(`
                *,
                pet:pets (*),
                applicant:profiles!adoption_applications_applicant_id_fkey (name, avatar, phone)
            `)
            .in('pet_id', petIds)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('获取收到的申请错误:', error);
            return [];
        }

        return data || [];
    },

    /**
     * 更新申请状态 (宠物主人使用)
     */
    async updateApplicationStatus(
        applicationId: string,
        status: 'approved' | 'rejected',
        notes?: string
    ): Promise<boolean> {
        const { data, error } = await supabase
            .from('adoption_applications')
            .update({
                status: status, // Fix: use shorthand if possible, or key: value
                notes: notes || null,
                updated_at: new Date().toISOString()
            })
            .eq('id', applicationId)
            .select('pet_id') // 需要由 application 获取 pet_id 以更新宠物状态
            .single();

        if (error) {
            console.error('更新申请状态失败:', error);
            return false;
        }

        // 如果批准申请，同时更新宠物状态为已领养
        if (status === 'approved' && data) {
            const { error: petError } = await supabase
                .from('pets')
                .update({ status: 'adopted' })
                .eq('id', data.pet_id);

            if (petError) {
                console.error('更新宠物状态失败:', petError);
            }
        }

        return true;
    },

    /**
     * 取消申请
     */
    async cancelApplication(applicationId: string): Promise<boolean> {
        const { error } = await supabase
            .from('adoption_applications')
            .update({
                status: 'cancelled',
                updated_at: new Date().toISOString()
            })
            .eq('id', applicationId);

        if (error) {
            console.error('取消申请失败:', error);
            return false;
        }

        return true;
    }
};
