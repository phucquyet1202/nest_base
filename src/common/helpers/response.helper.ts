import type { Response } from 'express';
import { ResponseDto } from '../dto/response.dto';

export class ResponseHelper {
  static success<T>(
    res: Response,
    data: T,
    message: string = 'Success',
    statusCode: number = 200,
  ): Response {
    return res.status(statusCode).json(ResponseDto.success(message, data));
  }

  static error(
    res: Response,
    message: string,
    statusCode: number = 400,
    error?: string,
  ): Response {
    return res.status(statusCode).json(ResponseDto.error(message, error));
  }

  static created<T>(
    res: Response,
    data: T,
    message: string = 'Created successfully',
  ): Response {
    return this.success(res, data, message, 201);
  }

  static noContent(res: Response): Response {
    return res.status(204).send();
  }

  static pagination<T>(
    res: Response,
    data: T[],
    total: number,
    page: number,
    limit: number,
    message: string = 'Success',
  ): Response {
    return res.status(200).json({
      success: true,
      message,
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      timestamp: new Date().toISOString(),
    });
  }
}

