export class ResponseDto<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;

  constructor(success: boolean, message: string, data?: T, error?: string) {
    this.success = success;
    this.message = message;
    this.data = data;
    this.error = error;
  }

  static success<T>(message: string, data?: T): ResponseDto<T> {
    return new ResponseDto(true, message, data);
  }

  static error(message: string, error?: string): ResponseDto<null> {
    return new ResponseDto(false, message, null, error);
  }
}

