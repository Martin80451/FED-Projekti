import jwt from "jsonwebtoken";
import { Secret } from "jsonwebtoken";

function generateToken(data: { email: string; id: string; role: string }) {
  const accessToken = jwt.sign(data, process.env.JWT_SECRET as Secret, {
    expiresIn: "30min",
  });
  const refreshToken = jwt.sign(data, process.env.REFRESH_SECRET as Secret, {
    expiresIn: "7d",
  });
  return { accessToken, refreshToken };
}

export { generateToken };
