import { Response } from "express";
import { UPLOAD_BASE_URL } from "../config";
import { getUserWithRequests } from "../database/crud/user";
import { AuthRequest } from "../middlewares/auth";

export async function getProfile(req: AuthRequest, res: Response) {
	try {
		if (!req.user?.id) {
			return res.status(401).json({
				success: false,
				code: 401,
				message: "User ID missing in token",
			});
		}

		const user = await getUserWithRequests(req.user.id);
		const requestsWithUrls = (user as any).requests?.map((r: any) => ({
			...r.toJSON(),
			files:
				r.files?.map((path: string) => `${UPLOAD_BASE_URL}${path}`) ||
				[],
		}));

		return res.status(200).json({
			success: true,
			code: 200,
			message: "Profile fetched successfully",
			data: {
				user: {
					id: user.id,
					firstName: user.firstName,
					lastName: user.lastName,
					email: user.email,
					role: user.role,
				},
				requests: requestsWithUrls,
			},
		});
	} catch (e) {
		console.error(e);
		return res.status(500).json({
			success: false,
			code: 500,
			message: "Failed to fetch profile",
		});
	}
}
