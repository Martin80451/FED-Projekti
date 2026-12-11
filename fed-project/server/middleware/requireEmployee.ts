import { Request, Response, NextFunction } from "express";

export function requireEmployee(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.user || req.user.role !== "Customer") {
    res.status(403).json({
      error: "The user is not authorized to do this",
      statusCode: 403,
    });
    return;
  }

  next();
}