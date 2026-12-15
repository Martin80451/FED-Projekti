import { Router, Request, Response, NextFunction } from "express";
import { sendOk, sendCreated } from "../response";
import { requireAuth } from "../middleware/requireAuth";
import {
  createOrderQuery,
  getAllOrdersQuery,
  getOrderQuery,
  modifyOrderStatusQuery,
} from "../queries/orderQueries";

const router = Router();

router.get("/:id", requireAuth, viewOrder);
router.get("/", requireAuth, viewOrders);
router.post("/", requireAuth, createOrder);
router.patch("/:id", requireAuth, modifyOrderStatus);

export default router;

async function viewOrder(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const id = req.params.id as string;
    const order = await getOrderQuery(id);
    if (!order) {
      return void res
        .status(404)
        .json({ error: "Order not found", statusCode: 404 });
    }
    sendOk(res, order);
  } catch (err) {
    next(err);
  }
}
async function viewOrders(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    sendOk(res, await getAllOrdersQuery());
  } catch (err) {
    next(err);
  }
}

async function createOrder(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    sendCreated(
      res,
      await createOrderQuery(req.body),
      "New order created successfully!",
    );
  } catch (err) {
    next(err);
  }
}

async function modifyOrderStatus(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const orderId = req.params.id as string;
    const order = await getOrderQuery(orderId);
    if (!order) {
      return void res
        .status(404)
        .json({ error: "Order not found", statusCode: 404 });
    }

    const statuses = ["New", "Processing", "Completed", "Cancelled"];
    if (!req.body || !statuses.includes(req.body.status)) {
      return void res
        .status(400)
        .json({ error: "Invalid order status", statusCode: 400 });
    }
    sendOk(res, await modifyOrderStatusQuery(orderId, req.body.status));
  } catch (err) {
    next(err);
  }
}
