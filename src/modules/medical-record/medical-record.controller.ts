import { Request, Response, NextFunction } from 'express';
import { MedicalRecordService } from './medical-record.service';
import { sendResponse } from '../../shared/utils/response';
import { parsePagination, createPaginationMeta } from '../../shared/utils/pagination';

export class MedicalRecordController {
  private recordService: MedicalRecordService;

  constructor() {
    this.recordService = new MedicalRecordService();
  }

  createRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const record = await this.recordService.createRecord(req.user!.userId, req.body);
      sendResponse({ res, statusCode: 201, message: 'Medical record created successfully', data: record });
    } catch (error) {
      next(error);
    }
  };

  listRecords = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const filters = { patientId: req.query.patientId as string | undefined };
      const { records, total } = await this.recordService.listRecords(
        req.user!.userId, req.user!.role, filters, skip, limit,
      );
      const pagination = createPaginationMeta(total, { page, limit, skip });
      sendResponse({ res, message: 'Medical records retrieved', data: records, pagination });
    } catch (error) {
      next(error);
    }
  };

  getRecordById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const record = await this.recordService.getRecordById(String(req.params.id), req.user!.userId, req.user!.role);
      sendResponse({ res, message: 'Medical record retrieved', data: record });
    } catch (error) {
      next(error);
    }
  };

  updateRecord = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const record = await this.recordService.updateRecord(String(req.params.id), req.user!.userId, req.body);
      sendResponse({ res, message: 'Medical record updated', data: record });
    } catch (error) {
      next(error);
    }
  };
}
