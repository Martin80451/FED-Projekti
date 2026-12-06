import helmet from "helmet";
import cors from "cors";
import bodyParser from "body-parser";

import type { Response, Request } from "express";
import app from "./index";

app.use(helmet());
app.use(cors());
app.use(bodyParser.json());
