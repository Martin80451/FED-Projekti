import jwt from "jsonwebtoken";
import { Secret } from "jsonwebtoken";

function generateToken(data: { email: string; id: string; role: string }) {
  return jwt.sign(data, process.env.JWT_SECRET as Secret, { expiresIn: "1h" });
}

export { generateToken };
