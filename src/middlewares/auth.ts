// src/middlewares/auth.ts
import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config";
import { UserRole } from "../database/models/User";

export interface AuthRequest extends Request {
	user?: {
		id: number;
		email: string;
		role: UserRole;
		firstName?: string;
		lastName?: string;
	};
}

function extractToken(req: Request): string | null {
	// Check cookie first (httpOnly), then Authorization header
	const cookieToken = (req as AuthRequest).cookies?.token;
	if (cookieToken) return cookieToken.replace(/^Bearer\s*/, "");

	const authHeader = req.headers.authorization;
	if (authHeader?.startsWith("Bearer ")) return authHeader.split(" ")[1];

	return null;
}

// src/middlewares/auth.ts
export function verifyToken(
	req: AuthRequest,
	res: Response,
	next: NextFunction,
) {
	let token: string | null = null;

	const authHeader = req.headers.authorization;
	if (authHeader?.startsWith("Bearer ")) {
		token = authHeader.split(" ")[1];
	}
	// ✅ Cookie has "Bearer " prefix — strip it before verifying
	else if (req.cookies?.token) {
		token = req.cookies.token.replace(/^Bearer\s+/, "");
	}

	if (!token) {
		return res
			.status(401)
			.json({ success: false, code: 401, message: "No token provided" });
	}

	try {
		const payload = jwt.verify(token, JWT_SECRET) as AuthRequest["user"];
		req.user = payload;
		next();
	} catch {
		return res.status(401).json({
			success: false,
			code: 401,
			message: "Invalid or expired token",
		});
	}
}

// ✅ Same fix for verifyTokenOptional
export function verifyTokenOptional(
	req: AuthRequest,
	_res: Response,
	next: NextFunction,
) {
	let token: string | null = null;

	const authHeader = req.headers.authorization;
	if (authHeader?.startsWith("Bearer ")) {
		token = authHeader.split(" ")[1];
	} else if (req.cookies?.token) {
		token = req.cookies.token.replace(/^Bearer\s+/, "");
	}

	if (token) {
		try {
			const payload = jwt.verify(
				token,
				JWT_SECRET,
			) as AuthRequest["user"];
			req.user = payload;
		} catch {
			// Ignore invalid tokens
		}
	}
	next();
}
