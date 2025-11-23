export class HttpException extends Error {
  statusCode: number;
  details?: any;

  constructor(statusCode: number, message: string, details?: any) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class BadRequestException extends HttpException{
  constructor(message: string = "Bad Request"){
    super(400, message)
  }
}

export class NotFoundException extends HttpException{
  constructor(message: string = "Resource not found"){
    super(404, message)
  }
}

export class UnauthorizedException extends HttpException{
  constructor(message: string = "Forbidden"){
    super(401, message)
  }
}

export class ForbiddenException extends HttpException{
  constructor(message: string = "Forbidden"){
    super(403, message)
  }
}

export class InternalServerErrorException extends HttpException{
  constructor(message: string = "Internal Server Error"){
    super(500, message)
  }
}