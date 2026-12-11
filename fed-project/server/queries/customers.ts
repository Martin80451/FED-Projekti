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
    const result = await viewCustomerQuery.get(id);
    sendOk(res, result);
  } catch (err) {
    next(err);
  }
}

async function viewCustomers(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const { ...params } = req.params;
    const viewCustomersQuery = db.prepare(
      "SELECT * FROM Users WHERE FirstName = (?)",
    );
    const results = viewCustomersQuery.all();
    sendOk(res, results);
  } catch (err) {
    next(err);
  }
}

async function addCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const userId = faker.string.uuid({ version: 7 });
    const data = {
      userId,
      ...req.body,
      Role: "Customer",
      MembershipStatus: "Inactive",
    };
    const addCustomerQuery = db.prepare(
      "INSERT INTO Users VALUES (@UserId, @FirstName, @LastName, @Email, @PhoneNumber, @PasswordHash, @Role, @MembershipStatus)",
    );

    const result = await addCustomerQuery.run(data);
    sendCreated(res, result, "New customer created successfully!");
  } catch (err) {
    next(err);
  }
}

async function modifyCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const modifyCustomerQuery = db.prepare(
      "UPDATE Users SET FirstName = (?) WHERE UserId = (?)",
    );
    const results = modifyCustomerQuery.run(
      req.body.firstName,
      req.body.userId,
    );
    sendOk(res, results);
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
