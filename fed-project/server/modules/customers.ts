import { Router, Request, Response, NextFunction } from "express";
import { sendOk, sendCreated, sendNoContent } from "../response";
import { requireAuth } from "../middleware/requireAuth";
import {
  createCustomerQuery,
  getCustomerQuery,
  getCustomersQuery,
  modifyCustomerQuery,
  deleteCustomerQuery,
} from "../queries/customerQueries";

const router = Router();

router.get("/:id", requireAuth, viewCustomer);
router.get("/", requireAuth, viewCustomers);
router.post("/", requireAuth, addCustomer);
router.patch("/:id", requireAuth, modifyCustomer);
router.delete("/:id", requireAuth, removeCustomer);

export default router;

async function viewCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const id = req.params.id as string;
    const customer = await getCustomerQuery(id);
    if (!customer) {
      return void res
        .status(404)
        .json({ error: "User not found", statusCode: 404 });
    }
    sendOk(res, customer);
  } catch (err) {
    next(err);
  }
}

async function viewCustomers(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    sendOk(res, await getCustomersQuery(req.params));
  } catch (err) {
    next(err);
  }
}

async function addCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    sendCreated(
      res,
      await createCustomerQuery(req.body),
      "New customer created successfully!",
    );
  } catch (err) {
    next(err);
  }
}

async function modifyCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const customerId = req.params.id as string;
    const user = await getCustomerQuery(customerId);
    if (!user) {
      return void res
        .status(404)
        .json({ error: "User not found", statusCode: 404 });
    }
    sendOk(res, await modifyCustomerQuery(req.body, customerId));
  } catch (err) {
    next(err);
  }
}

async function removeCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const customerId = req.params.id as string;
    const user = await getCustomerQuery(customerId);
    if (!user) {
      return void res
        .status(404)
        .json({ error: "User not found", statusCode: 404 });
    }
    await deleteCustomerQuery(customerId);
    sendNoContent(res);
  } catch (err) {
    next(err);
  }
}
