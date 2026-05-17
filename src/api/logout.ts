import { Request, Response } from "express";

export default function logout(req: Request, res: Response) {
	res.clearCookie("token", {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "strict",
	});
	res.json({ success: true, code: 200, message: "Logged out" });
}
