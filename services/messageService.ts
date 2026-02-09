import { supabase, Conversation, ChatMessage, Profile, SystemNotification } from './supabase';
import { Message } from '../types';

export const messageService = {
    /**
     * 获取会话列表
     */
    async getConversations(): Promise<Message[]> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return [];

        const { data, error } = await supabase
            .from('conversations')
            .select(`
        *,
        participant1:profiles!conversations_participant1_id_fkey(*),
        participant2:profiles!conversations_participant2_id_fkey(*)
      `)
            .or(`participant1_id.eq.${user.id},participant2_id.eq.${user.id}`)
            .order('last_message_at', { ascending: false });

        if (error) {
            console.error('获取会话列表失败:', error);
            return [];
        }

        // 转换为前端 Message 类型
        const messages: Message[] = (data || []).map(conv => {
            const partner = conv.participant1_id === user.id ? conv.participant2 : conv.participant1;
            return {
                id: conv.id,
                sender: partner?.name || '未知用户',
                avatar: partner?.avatar || 'https://i.pravatar.cc/150?u=unknown',
                lastMessage: conv.last_message || '',
                time: formatTime(conv.last_message_at),
                unread: false // 需要单独查询未读数
            };
        });

        // 查询每个会话的未读消息数
        for (const msg of messages) {
            const unreadCount = await this.getUnreadCount(msg.id);
            msg.unread = unreadCount > 0;
        }

        return messages;
    },

    /**
     * 获取或创建会话
     */
    async getOrCreateConversation(partnerId: string): Promise<string | null> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('请先登录');

        // 先查找是否已存在会话
        const { data: existing } = await supabase
            .from('conversations')
            .select('id')
            .or(`and(participant1_id.eq.${user.id},participant2_id.eq.${partnerId}),and(participant1_id.eq.${partnerId},participant2_id.eq.${user.id})`)
            .single();

        if (existing) return existing.id;

        // 创建新会话
        const { data, error } = await supabase
            .from('conversations')
            .insert({
                participant1_id: user.id,
                participant2_id: partnerId
            })
            .select('id')
            .single();

        if (error) {
            console.error('创建会话失败:', error);
            return null;
        }

        return data.id;
    },

    /**
     * 获取聊天记录
     */
    async getChatMessages(conversationId: string): Promise<ChatMessage[]> {
        const { data, error } = await supabase
            .from('chat_messages')
            .select(`
        *,
        sender:profiles!chat_messages_sender_id_fkey(*)
      `)
            .eq('conversation_id', conversationId)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('获取聊天记录失败:', error);
            return [];
        }

        return data || [];
    },

    /**
     * 发送消息
     */
    async sendMessage(conversationId: string, content: string, imageUrl?: string): Promise<ChatMessage | null> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('请先登录');

        const { data, error } = await supabase
            .from('chat_messages')
            .insert({
                conversation_id: conversationId,
                sender_id: user.id,
                content: content || null,
                image_url: imageUrl || null
            })
            .select()
            .single();

        if (error) {
            console.error('发送消息失败:', error);
            return null;
        }

        // 更新会话的最后消息
        await supabase
            .from('conversations')
            .update({
                last_message: content || '[图片]',
                last_message_at: new Date().toISOString()
            })
            .eq('id', conversationId);

        return data;
    },

    /**
     * 标记消息为已读
     */
    async markAsRead(conversationId: string): Promise<void> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        await supabase
            .from('chat_messages')
            .update({ is_read: true })
            .eq('conversation_id', conversationId)
            .neq('sender_id', user.id);
    },

    /**
     * 获取未读消息数
     */
    async getUnreadCount(conversationId: string): Promise<number> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return 0;

        const { count, error } = await supabase
            .from('chat_messages')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', conversationId)
            .eq('is_read', false)
            .neq('sender_id', user.id);

        if (error) return 0;
        return count || 0;
    },

    /**
     * 获取系统通知
     */
    async getSystemNotifications(): Promise<Message[]> {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return [];

        const { data, error } = await supabase
            .from('system_notifications')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('获取系统通知失败:', error);
            return [];
        }

        return (data || []).map(n => ({
            id: n.id,
            sender: n.title,
            avatar: '',
            lastMessage: n.content,
            time: formatTime(n.created_at),
            unread: !n.is_read,
            isSystem: true
        }));
    },

    /**
     * 标记系统通知为已读
     */
    async markNotificationAsRead(notificationId: string): Promise<void> {
        await supabase
            .from('system_notifications')
            .update({ is_read: true })
            .eq('id', notificationId);
    },

    /**
     * 订阅新消息 (实时)
     */
    subscribeToMessages(conversationId: string, callback: (message: ChatMessage) => void) {
        return supabase
            .channel(`chat:${conversationId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'chat_messages',
                    filter: `conversation_id=eq.${conversationId}`
                },
                (payload) => {
                    callback(payload.new as ChatMessage);
                }
            )
            .subscribe();
    }
};

// 辅助函数：格式化时间
function formatTime(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days === 1) return '昨天';
    if (days < 7) return `${days}天前`;

    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
}
