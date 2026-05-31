import { Request, Response, NextFunction } from 'express';
import { NotificationService } from './notification.service';
import { sendResponse } from '../../shared/utils/response';
import { parsePagination, createPaginationMeta } from '../../shared/utils/pagination';

export class NotificationController {
  private notificationService: NotificationService;

  constructor() {
    this.notificationService = new NotificationService();
  }

  getNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page, limit, skip } = parsePagination(req.query, 20);
      const { notifications, total } = await this.notificationService.getNotifications(
        req.user!.userId, skip, limit,
      );
      const pagination = createPaginationMeta(total, { page, limit, skip });
      sendResponse({ res, message: 'Notifications retrieved', data: notifications, pagination });
    } catch (error) {
      next(error);
    }
  };

  getUnreadCount = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const count = await this.notificationService.getUnreadCount(req.user!.userId);
      sendResponse({ res, message: 'Unread count retrieved', data: { unreadCount: count } });
    } catch (error) {
      next(error);
    }
  };

  markAsRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const notification = await this.notificationService.markAsRead(String(req.params.id), req.user!.userId);
      sendResponse({ res, message: 'Notification marked as read', data: notification });
    } catch (error) {
      next(error);
    }
  };

  markAllAsRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.notificationService.markAllAsRead(req.user!.userId);
      sendResponse({ res, message: 'All notifications marked as read' });
    } catch (error) {
      next(error);
    }
  };
}
