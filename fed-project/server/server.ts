import express from "express";
import helmet from "helmet";
import cors from "cors";
import bodyParser from "body-parser";

import type { Response, Request } from "express";

const app = express();

app.use(helmet());
app.use(cors({ origin: "http://localhost:5000" }));
app.use(bodyParser.json());

export default app;
