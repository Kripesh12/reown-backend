// middleware/errorMiddleware.ts
import { Request, Response, NextFunction } from "express";
import { HttpException } from "../utils/HttpException";
import { QueryFailedError } from "typeorm";

export function errorMiddleware(
  err: Error | HttpException,
  req: Request,
  res: Response,
  next: NextFunction
) {
  let status = err instanceof HttpException ? err.statusCode : 500;
  let message = err.message || "Internal Server Error";
  let details = err instanceof HttpException ? err.details : undefined;

  // Handle TypeORM errors
  if (err instanceof QueryFailedError) {
    const dbError = err as any;
    if (dbError.code === "23505" || dbError.code === "ER_DUP_ENTRY") {
      status = 409;
      message = "Resource already exists";
      if (dbError.detail?.includes("email")) {
        details = { field: "email", message: "Email already exists" };
      }
    }
  }

  // Handle JWT errors
  if (err.name === "JsonWebTokenError") {
    status = 401;
    message = "Invalid token";
  }

  if (err.name === "TokenExpiredError") {
    status = 401;
    message = "Token expired";
  }

  console.error(`[Error]: ${req.method} ${req.url} →`, err);

  res.status(status).json({
    success: false,
    message,
    ...(details && { details }),
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}
