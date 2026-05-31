import { NotificationRepository } from './notification.repository';
import { INotification, NotificationType } from '../../shared/types';
import { AppError } from '../../shared/errors/AppError';

/**
 * Notification Service
 * Manages in-app notifications
 * Uses Strategy pattern - can be extended with SMS, push notification strategies
 */
export class NotificationService {
  private notificationRepository: NotificationRepository;

  constructor() {
    this.notificationRepository = new NotificationRepository();
  }

  /**
   * Create a notification
   */
  async createNotification(
    recipientId: string,
    type: NotificationType,
    title: string,
    message: string,
    metadata?: Record<string, unknown>,
  ): Promise<INotification> {
    return this.notificationRepository.create({
      recipient: recipientId as any,
      type,
      title,
      message,
      metadata,
    });
  }

  /**
   * Get user's notifications
   */
  async getNotifications(
    userId: string,
    skip: number,
    limit: number,
  ): Promise<{ notifications: INotification[]; total: number }> {
    const [notifications, total] = await Promise.all([
      this.notificationRepository.findByRecipient(userId, skip, limit),
      this.notificationRepository.countByRecipient(userId),
    ]);
    return { notifications, total };
  }

  /**
   * Get unread count
   */
  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationRepository.countUnread(userId);
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string, userId: string): Promise<INotification> {
    const notification = await this.notificationRepository.markAsRead(notificationId, userId);
    if (!notification) {
      throw AppError.notFound('Notification');
    }
    return notification;
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepository.markAllAsRead(userId);
  }
}
