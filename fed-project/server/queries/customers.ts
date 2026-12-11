import { Router, Request, Response, NextFunction } from "express";
import { sendOk, sendCreated, sendNoContent } from "../response";
import { requireAuth } from "../middleware/requireAuth";
import { faker } from "@faker-js/faker";

import db from "@/../../server/data/createDatabase";

const router = Router();

export default router;

async function viewCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const id = req.params.id as string;
    const viewCustomerQuery = db.prepare(
      "SELECT * FROM Users WHERE UserId = (?)",
    );
    await viewCustomerQuery.get(id);
  } catch (err) {
    next(err);
  }
}

async function viewCustomers(req: Request, res: Response, next: NextFunction) {
  try {
    const { ...params } = req.params;
    const viewCustomersQuery = db.prepare(
      "SELECT * FROM Users Where FirstName = (?)",
    );
  } catch (err) {
    next(err);
  }
}

async function addCustomer(req: Request, res: Response, next: NextFunction) {
  try {
  } catch (err) {
    next(err);
  }
}

async function modifyCustomer(req: Request, res: Response, next: NextFunction) {
  try {
  } catch (err) {
    next(err);
  }
}

async function removeCustomer(req: Request, res: Response, next: NextFunction) {
  try {
  } catch (err) {
    next(err);
  }
}
