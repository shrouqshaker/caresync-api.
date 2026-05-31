import { Request, Response, NextFunction } from 'express';
import { DoctorService } from './doctor.service';
import { sendResponse } from '../../shared/utils/response';
import { parsePagination, createPaginationMeta } from '../../shared/utils/pagination';

export class DoctorController {
  private doctorService: DoctorService;

  constructor() {
    this.doctorService = new DoctorService();
  }

  createProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const doctor = await this.doctorService.createProfile(req.user!.userId, req.body);
      sendResponse({ res, statusCode: 201, message: 'Doctor profile created successfully', data: doctor });
    } catch (error) {
      next(error);
    }
  };

  searchDoctors = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const filters = {
        specialization: req.query.specialization as string | undefined,
        city: req.query.city as string | undefined,
        minRating: req.query.minRating ? Number(req.query.minRating) : undefined,
        maxFee: req.query.maxFee ? Number(req.query.maxFee) : undefined,
        search: req.query.search as string | undefined,
        sortBy: req.query.sortBy as string | undefined,
        order: req.query.order as string | undefined,
      };

      const { doctors, total } = await this.doctorService.searchDoctors(filters, skip, limit);
      const pagination = createPaginationMeta(total, { page, limit, skip });
      sendResponse({ res, message: 'Doctors retrieved successfully', data: doctors, pagination });
    } catch (error) {
      next(error);
    }
  };

  getDoctorById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const doctor = await this.doctorService.getDoctorById(String(req.params.id));
      sendResponse({ res, message: 'Doctor retrieved successfully', data: doctor });
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const doctor = await this.doctorService.updateProfile(req.user!.userId, req.body);
      sendResponse({ res, message: 'Doctor profile updated successfully', data: doctor });
    } catch (error) {
      next(error);
    }
  };

  setAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const doctor = await this.doctorService.setAvailability(req.user!.userId, req.body.slots);
      sendResponse({ res, message: 'Availability updated successfully', data: doctor });
    } catch (error) {
      next(error);
    }
  };

  getAvailableSlots = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const slots = await this.doctorService.getAvailableSlots(
        String(req.params.id),
        String(req.query.date),
      );
      sendResponse({ res, message: 'Available slots retrieved successfully', data: slots });
    } catch (error) {
      next(error);
    }
  };

  getSpecializations = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const specializations = await this.doctorService.getSpecializations();
      sendResponse({ res, message: 'Specializations retrieved successfully', data: specializations });
    } catch (error) {
      next(error);
    }
  };
}
