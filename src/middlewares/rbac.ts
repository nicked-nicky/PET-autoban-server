// src/middlewares/rbac.ts
import { NextFunction, Response } from "express";
import { UserRole } from "../database/models/User";
import { AuthRequest } from "./auth";

export function requireRole(...roles: UserRole[]) {
	return (req: AuthRequest, res: Response, next: NextFunction) => {
		if (!req.user)
			return res
				.status(401)
				.json({
					success: false,
					code: 401,
					message: "Authentication required",
				});
		if (!roles.includes(req.user.role))
			return res
				.status(403)
				.json({ success: false, code: 403, message: "Forbidden" });
		next();
	};
}
