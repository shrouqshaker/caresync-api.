import { Request, Response, NextFunction } from 'express';
import { ReviewService } from './review.service';
import { sendResponse } from '../../shared/utils/response';
import { parsePagination, createPaginationMeta } from '../../shared/utils/pagination';

export class ReviewController {
  private reviewService: ReviewService;

  constructor() {
    this.reviewService = new ReviewService();
  }

  createReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const review = await this.reviewService.createReview(req.user!.userId, req.body);
      sendResponse({ res, statusCode: 201, message: 'Review submitted successfully', data: review });
    } catch (error) {
      next(error);
    }
  };

  getDoctorReviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const { reviews, total } = await this.reviewService.getDoctorReviews(String(req.params.doctorId), skip, limit);
      const pagination = createPaginationMeta(total, { page, limit, skip });
      sendResponse({ res, message: 'Doctor reviews retrieved', data: reviews, pagination });
    } catch (error) {
      next(error);
    }
  };

  getMyReviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const { reviews, total } = await this.reviewService.getMyReviews(req.user!.userId, skip, limit);
      const pagination = createPaginationMeta(total, { page, limit, skip });
      sendResponse({ res, message: 'Your reviews retrieved', data: reviews, pagination });
    } catch (error) {
      next(error);
    }
  };

  updateReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const review = await this.reviewService.updateReview(String(req.params.id), req.user!.userId, req.body);
      sendResponse({ res, message: 'Review updated successfully', data: review });
    } catch (error) {
      next(error);
    }
  };

  deleteReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.reviewService.deleteReview(String(req.params.id), req.user!.userId);
      sendResponse({ res, message: 'Review deleted successfully' });
    } catch (error) {
      next(error);
    }
  };

  toggleVisibility = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const review = await this.reviewService.toggleVisibility(String(req.params.id));
      sendResponse({ res, message: 'Review visibility toggled', data: review });
    } catch (error) {
      next(error);
    }
  };
}
