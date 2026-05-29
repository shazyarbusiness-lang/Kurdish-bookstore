import { Request, Response, NextFunction } from "express";

export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  if (req.session.adminAuthenticated === true) {
    next();
  } else {
    res.status(401).json({ error: "Unauthorized" });
  }
}
