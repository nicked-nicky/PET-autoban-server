import { hash } from "bcrypt";
import { Request, Response } from "express";
import { createUser } from "../database/crud/user";
import { ValidationError } from "../errors/instances";
import { UserRegisterReq } from "../types/requests";

export async function register(
	req: Request<{}, any, UserRegisterReq>,
	res: Response,
) {
	const { firstName, lastName, email, password } = req.body;
	if (!email || !password) {
		return res
			.status(400)
			.json({
				success: false,
				code: 400,
				message: "Email and password are required",
			});
	}
	if (password.length < 6) {
		return res
			.status(400)
			.json({
				success: false,
				code: 400,
				message: "Password must be at least 6 characters",
			});
	}

	try {
		const hashedPassword = await hash(password, 12);
		const user = await createUser({
			firstName,
			lastName,
			email,
			password: hashedPassword,
		});

		return res.status(201).json({
			success: true,
			code: 201,
			message: "User created successfully",
			user: {
				firstName: user.firstName,
				lastName: user.lastName,
				email: user.email,
				role: user.role,
			},
		});
	} catch (error) {
		if (error instanceof ValidationError) {
			return res
				.status(400)
				.json({ success: false, code: 400, message: error.message });
		}
		console.error(error);
		return res
			.status(500)
			.json({
				success: false,
				code: 500,
				message: "Server error during registration",
			});
	}
}
