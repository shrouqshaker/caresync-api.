import { Request, Response, NextFunction } from 'express';
import { AppointmentService } from './appointment.service';
import { sendResponse } from '../../shared/utils/response';
import { parsePagination, createPaginationMeta } from '../../shared/utils/pagination';
import { AppointmentStatus } from '../../shared/types';

export class AppointmentController {
  private appointmentService: AppointmentService;

  constructor() {
    this.appointmentService = new AppointmentService();
  }

  /**
   * POST /api/v1/appointments
   */
  bookAppointment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const appointment = await this.appointmentService.bookAppointment(req.user!.userId, req.body);
      sendResponse({
        res,
        statusCode: 201,
        message: 'Appointment booked successfully',
        data: appointment,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/v1/appointments
   */
  listAppointments = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const filters = {
        status: req.query.status as string as AppointmentStatus | undefined,
        fromDate: req.query.fromDate as string | undefined,
        toDate: req.query.toDate as string | undefined,
      };

      const { appointments, total } = await this.appointmentService.listAppointments(
        req.user!.userId,
        req.user!.role,
        filters,
        skip,
        limit,
      );

      const pagination = createPaginationMeta(total, { page, limit, skip });
      sendResponse({
        res,
        message: 'Appointments retrieved successfully',
        data: appointments,
        pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/v1/appointments/upcoming
   */
  getUpcoming = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const appointments = await this.appointmentService.getUpcomingAppointments(
        req.user!.userId,
        req.user!.role,
      );
      sendResponse({ res, message: 'Upcoming appointments retrieved', data: appointments });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/v1/appointments/stats
   */
  getStats = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = await this.appointmentService.getStats();
      sendResponse({ res, message: 'Appointment statistics retrieved', data: stats });
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/v1/appointments/:id
   */
  getAppointmentById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const appointment = await this.appointmentService.getAppointmentById(
        String(req.params.id),
        req.user!.userId,
        req.user!.role,
      );
      sendResponse({ res, message: 'Appointment retrieved successfully', data: appointment });
    } catch (error) {
      next(error);
    }
  };

  /**
   * PATCH /api/v1/appointments/:id/confirm
   */
  confirmAppointment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const appointment = await this.appointmentService.confirmAppointment(
        String(req.params.id),
        req.user!.userId,
      );
      sendResponse({ res, message: 'Appointment confirmed successfully', data: appointment });
    } catch (error) {
      next(error);
    }
  };

  /**
   * PATCH /api/v1/appointments/:id/complete
   */
  completeAppointment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const appointment = await this.appointmentService.completeAppointment(
        String(req.params.id),
        req.user!.userId,
        req.body.notes,
      );
      sendResponse({ res, message: 'Appointment completed successfully', data: appointment });
    } catch (error) {
      next(error);
    }
  };

  /**
   * PATCH /api/v1/appointments/:id/cancel
   */
  cancelAppointment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const appointment = await this.appointmentService.cancelAppointment(
        String(req.params.id),
        req.user!.userId,
        req.user!.role,
        req.body.reason,
      );
      sendResponse({ res, message: 'Appointment cancelled successfully', data: appointment });
    } catch (error) {
      next(error);
    }
  };
}
