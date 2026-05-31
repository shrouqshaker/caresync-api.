import { Notification } from './notification.model';
import { INotification, NotificationType } from '../../shared/types';

export class NotificationRepository {
  async create(data: Partial<INotification>): Promise<INotification> {
    const notification = new Notification(data);
    return notification.save();
  }

  async findByRecipient(recipientId: string, skip: number = 0, limit: number = 20): Promise<INotification[]> {
    return Notification.find({ recipient: recipientId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async countByRecipient(recipientId: string): Promise<number> {
    return Notification.countDocuments({ recipient: recipientId }).exec();
  }

  async countUnread(recipientId: string): Promise<number> {
    return Notification.countDocuments({ recipient: recipientId, isRead: false }).exec();
  }

  async markAsRead(id: string, recipientId: string): Promise<INotification | null> {
    return Notification.findOneAndUpdate(
      { _id: id, recipient: recipientId },
      { isRead: true },
      { new: true },
    ).exec();
  }

  async markAllAsRead(recipientId: string): Promise<void> {
    await Notification.updateMany(
      { recipient: recipientId, isRead: false },
      { isRead: true },
    ).exec();
  }
}
