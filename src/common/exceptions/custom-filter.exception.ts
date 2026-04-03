import {
  Catch,
  ExceptionFilter,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class CustomExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    // const responseData = exception.getResponse()['message'];
    const responseData =
      typeof exception.getResponse() === 'object' && exception.getResponse() !== null
        ? (exception.getResponse() as Record<string, any>)['message']
        : exception.getResponse();
    const errorMessage = Array.isArray(responseData)
      ? responseData.join('\n ')
      : responseData;
    response.status(status).json({
      success: false,
      message: errorMessage,
      data: [],
    });
  }
}
