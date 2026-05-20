import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.SESSION_SECRET || "nomadstay-secret-key-2026";

export interface AuthPayload {
  userId: number;
  email: string;
  role: "admin" | "user" | "barmen" ;
}

declare global {
  namespace Express {
    interface User {
      userId?: number;
      id?: number;
      name?: string;
      email: string;
      passwordHash?: string;
      role: AuthPayload["role"];
      createdAt?: Date;
    }
  }
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): AuthPayload {
  return jwt.verify(token, JWT_SECRET) as AuthPayload;
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Нэвтрэх шаардлагатай" });
    return;
  }
  try {
    req.user = verifyToken(auth.slice(7));
    next();
  } catch {
    res.status(401).json({ error: "Token хүчингүй байна" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Админ эрх шаардлагатай" });
      return;
    }
    next();
  });
}
export function requireBarmen(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.user?.role !== "barmen" && req.user?.role !== "admin") {
      res.status(403).json({ error: "Barmen эрх шаардлагатай" });
      return;
    }
    next();
  });
}
