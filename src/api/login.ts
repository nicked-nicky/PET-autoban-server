// src/api/login.ts
import { compare } from "bcrypt";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config";
import { syncRequestsToUser } from "../database/crud/request";
import { getUserByEmail } from "../database/crud/user";
import { DatabaseError } from "../errors/instances";
import { UserLoginReq } from "../types/requests";

const JWT_EXPIRES_IN = "24h";

export async function login(
	req: Request<{}, any, UserLoginReq>,
	res: Response,
) {
	const { email, password } = req.body;
	if (!email || !password)
		return res.status(400).json({
			success: false,
			code: 400,
			message: "Email and password required",
		});

	try {
		const user = await getUserByEmail(email);
		const isValid = await compare(password, user.password);
		if (!isValid)
			return res.status(401).json({
				success: false,
				code: 401,
				message: "Invalid credentials",
			});

		syncRequestsToUser(user.id, user.email);

		const token = jwt.sign(
			{ id: user.id, email: user.email, role: user.role },
			JWT_SECRET,
			{ expiresIn: JWT_EXPIRES_IN, algorithm: "HS256" },
		);

		res.cookie("token", token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "strict",
			maxAge: 24 * 60 * 60 * 1000,
		});

		return res.status(200).json({
			success: true,
			code: 200,
			message: "Logged in",
			user: {
				id: user.id,
				firstName: user.firstName,
				lastName: user.lastName,
				email: user.email,
				role: user.role,
			},
		});
	} catch (e) {
		if (e instanceof DatabaseError)
			return res.status(401).json({
				success: false,
				code: 401,
				message: "Invalid credentials",
			});
		console.error(e);
		return res
			.status(500)
			.json({ success: false, code: 500, message: "Server error" });
	}
}
