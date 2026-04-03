import { Injectable } from '@nestjs/common';
import { responseType } from '../types';

@Injectable()
export class ResponseService {
  success<T = undefined>(data: T, message = ''): responseType<T> {
    return {
      success: true,
      message,
      data,
    };
  }
  fail<T = undefined>(data: T, message = ''): responseType<T> {
    return {
      success: false,
      message,
      data,
    };
  }
}
