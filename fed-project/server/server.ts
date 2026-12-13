import express from "express";
import helmet from "helmet";
import cors from "cors";
import bodyParser from "body-parser";

import { findUserQuery, createUserQuery } from "./queries/userQueries";
import { generateToken } from "./utils";
import { sendCreated, sendOk, errorHandler } from "./response";

import type { Response, Request, NextFunction } from "express";
import books from "@/../../server/modules/books";
import customers from "@/../../server/modules/customers";
import orders from "@/../../server/modules/orders";

const app = express();

app.use(helmet());
app.use(cors({ origin: "http://localhost:5000" }));
app.use(bodyParser.json());

app.use("/books", books);
app.use("/customers", customers);
app.use("/orders", orders);

app.post("/login", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, password } = req.body;
    const user = await findUserQuery(username, password);
    if (!user) {
      return res.status(401).send({ error: "Invalid credentials" });
    }
    const accessToken = generateToken({
      email: user.email,
      id: user.userId,
      role: user.role,
    });
    sendOk(res, accessToken, "User logged in");
  } catch (err) {
    next(err);
  }
});

app.post("/signup", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const newUser = await createUserQuery(req.body);
    const accessToken = generateToken({
      email: newUser.email,
      id: newUser.userId,
      role: newUser.role,
    });
    sendCreated(res, accessToken, "User created");
  } catch (err) {
    next(err);
  }
});

app.use(errorHandler);

export default app;
