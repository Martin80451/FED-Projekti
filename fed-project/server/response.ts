import { Request, Response, NextFunction } from "express";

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
