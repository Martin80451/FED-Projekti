import express from "express";
import helmet from "helmet";
import cors from "cors";
import jwt, { Secret } from "jsonwebtoken";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";

import { findUserQuery, createUserQuery } from "./queries/userQueries";
import { generateToken } from "./utils";
import { sendCreated, sendOk, errorHandler } from "./response";

import type { Response, Request, NextFunction } from "express";
import comics from "./modules/books";
import customers from "./modules/customers";
import orders from "./modules/orders";

const app = express();
const router = express.Router();

app.use("/api", router);

router.use(helmet());
router.use(cors({ origin: "http://localhost:3000", credentials: true }));
router.use(bodyParser.json());
router.use(cookieParser());

router.use("/comics", comics);
router.use("/customers", customers);
router.use("/orders", orders);

router.get("/", (req, res) => {
  res.send("Main page");
});

router.post(
  "/login",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;
      const user = await findUserQuery(email, password);
      if (!user) {
        return res.status(401).send({ error: "Invalid credentials" });
      }

      const { accessToken, refreshToken } = generateToken({
        email: user.email,
        id: user.userId,
        role: user.role,
      });

      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
      });

      sendOk(res, { accessToken, refreshToken }, "User logged in");
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  "/signup",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const newUser = await createUserQuery(req.body);
      const { accessToken, refreshToken } = generateToken({
        email: newUser.email,
        id: newUser.userId,
        role: newUser.role,
      });

      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
      });
      sendCreated(res, { accessToken, refreshToken }, "User created");
    } catch (err) {
      next(err);
    }
  },
);

router.post("/refresh", (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) return res.status(401).send("No refresh token");

  try {
    const payload = jwt.verify(token, process.env.REFRESH_SECRET as Secret);
    if (typeof payload !== "string") {
      const accessToken = jwt.sign(
        { email: payload.email, id: payload.id, role: payload.role },
        process.env.ACCESS_SECRET as Secret,
        { expiresIn: "15m" },
      );
      res.json({ accessToken });
    }
  } catch {
    res.status(401).send("Invalid refresh token");
  }
});

router.use(errorHandler);

export default app;
