import express from "express";
import helmet from "helmet";
import cors from "cors";
import bodyParser from "body-parser";

import { findUser, createUser } from "./queries/employees";
import { generateToken } from "./utils";
import { sendCreated, sendOk, errorHandler } from "./response";

import type { Response, Request, NextFunction } from "express";

const app = express();

app.use(helmet());
app.use(cors({ origin: "http://localhost:5000" }));
app.use(bodyParser.json());

app.post("/login", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, password } = req.body;
    const user = await findUser(username, password);
    if (!user) {
      return res.status(401).send({ error: "Invalid credentials" });
    }
    const accessToken = generateToken({
      email: user.email,
      id: user.id,
      role: user.role,
    });
    sendOk(res, accessToken, "User logged in");
  } catch (err) {
    next(err);
  }
});

app.post("/signup", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, phoneNumber, email, password, repeat_password } = req.body;
    const newUser = await createUser({
      name,
      email,
      password,
      repeat_password,
      phoneNumber,
    });
    const accessToken = generateToken({
      email: newUser.username,
      id: newUser.id,
      role: newUser.role,
    });
    sendCreated(res, accessToken, "User created");
  } catch (err) {
    next(err);
  }
});

app.use(errorHandler);

export default app;
