import { NextFunction, Request, Response } from "express";

export function sendOk(res: Response, data: unknown, message?: string) {
  res.status(200).json({
    data,
    message,
  });
}

export function sendCreated(res: Response, data: unknown, message?: string) {
  res.status(201).json({
    data,
    message,
  });
}

export function sendNoContent(res: Response) {
  res.status(204).send();
}

export function errorHandler(
  err: { statusCode: number; message: string },
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (res.headersSent) {
    next(err);
    return;
  }

  const statusCode = err.statusCode ?? 500;
  const message = err.message ?? "Something went wrong";

  console.error(`[ERROR] ${req.method} ${req.path} →`, message);

  res.status(statusCode).json({
    error: message,
    statusCode,
  });
}
