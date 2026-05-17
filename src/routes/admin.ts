import { Request, Response, Router } from "express";
import { getRequestById } from "../database/crud/request";
import {
	createReview,
	deleteReview,
	getReviewById,
	getReviews,
	updateReview,
} from "../database/crud/review";
import { getUsers } from "../database/crud/user";
import Requests from "../database/models/Requests";
import User from "../database/models/User";
import { AuthRequest, verifyToken } from "../middlewares/auth";
import { requireRole } from "../middlewares/rbac";

const adminRouter = Router();

// 🔐 All admin routes require auth + admin role
adminRouter.use(verifyToken, requireRole("admin"));

// === USERS ===
adminRouter.get(
	"/users",
	verifyToken,
	requireRole("admin"),
	async (req: AuthRequest, res) => {
		try {
			const users = await getUsers(100, 0);
			const currentUserId = req.user?.id;
			const sanitized = users
				.filter((u) => u.id !== currentUserId)
				.map((u) => ({
					id: u.id,
					email: u.email,
					firstName: u.firstName,
					lastName: u.lastName,
					role: u.role,
				}));
			res.json({ success: true, code: 200, data: sanitized });
		} catch (e: any) {
			res.status(500).json({
				success: false,
				code: 500,
				message: e.message,
			});
		}
	},
);

adminRouter.put(
	"/users/:id/role",
	verifyToken,
	requireRole("admin"),
	async (req: AuthRequest, res) => {
		try {
			const { id } = req.params;
			const user = await User.findByPk(Number(id));
			if (!user)
				return res.status(404).json({
					success: false,
					code: 404,
					message: "User not found",
				});

			// Toggle role
			const newRole = user.role === "admin" ? "user" : "admin";
			await user.update({ role: newRole });

			res.json({
				success: true,
				code: 200,
				message: `Role updated to ${newRole}`,
			});
		} catch (e: any) {
			res.status(500).json({
				success: false,
				code: 500,
				message: e.message,
			});
		}
	},
);

adminRouter.delete(
	"/users/:id",
	verifyToken,
	requireRole("admin"),
	async (req: AuthRequest, res) => {
		try {
			const { id } = req.params;

			const user = await User.findByPk(Number(id));
			if (!user)
				return res.status(404).json({
					success: false,
					code: 404,
					message: "User not found",
				});

			// Cascade delete: remove user's requests first
			await Requests.destroy({ where: { userId: id } });
			await user.destroy();

			res.json({
				success: true,
				code: 200,
				message: "User deleted with cascade",
			});
		} catch (e: any) {
			res.status(500).json({
				success: false,
				code: 500,
				message: e.message,
			});
		}
	},
);

// === REVIEWS ===
adminRouter.post(
	"/reviews",
	verifyToken,
	requireRole("admin"),
	async (req: Request, res: Response) => {
		try {
			const { rating, body, name } = req.body; // ✅ No issuerId
			if (rating === undefined || !body) {
				return res.status(400).json({
					success: false,
					code: 400,
					message: "Rating and body are required",
				});
			}
			const review = await createReview({
				rating: Number(rating) as 0 | 1 | 2 | 3 | 4 | 5,
				name,
				body,
			});
			res.status(201).json({ success: true, code: 201, data: review });
		} catch (e: any) {
			res.status(400).json({
				success: false,
				code: 400,
				message: e.message,
			});
		}
	},
);

// GET /admin/reviews — Ensure proper response
adminRouter.get(
	"/reviews",
	verifyToken,
	requireRole("admin"),
	async (_req: Request, res: Response) => {
		try {
			const reviews = await getReviews(100, 0);
			res.json({ success: true, code: 200, data: reviews });
		} catch (e: any) {
			res.status(500).json({
				success: false,
				code: 500,
				message: e.message,
			});
		}
	},
);

adminRouter.put(
	"/reviews/:id",
	verifyToken,
	requireRole("admin"),
	async (req: Request, res: Response) => {
		try {
			const { id } = req.params;
			const { rating, body } = req.body;
			const review = await getReviewById(Number(id));
			const updated = await updateReview(Number(id), { rating, body });
			res.json({ success: true, code: 200, data: updated });
		} catch (e: any) {
			res.status(400).json({
				success: false,
				code: 400,
				message: e.message,
			});
		}
	},
);

adminRouter.delete(
	"/reviews/:id",
	verifyToken,
	requireRole("admin"),
	async (req: Request, res: Response) => {
		try {
			const { id } = req.params;
			await deleteReview(Number(id));
			res.json({ success: true, code: 200, message: "Review deleted" });
		} catch (e: any) {
			res.status(400).json({
				success: false,
				code: 400,
				message: e.message,
			});
		}
	},
);

// === REQUESTS ===
adminRouter.put(
	"/requests/:id/status",
	verifyToken,
	requireRole("admin"),
	async (req: AuthRequest, res) => {
		try {
			const { id } = req.params;
			const { status } = req.body;
			if (!["pending", "confirmed"].includes(status)) {
				return res.status(400).json({
					success: false,
					code: 400,
					message: "Invalid status",
				});
			}
			const request = await getRequestById(Number(id));
			await request.update({ status });
			res.json({ success: true, code: 200, data: request });
		} catch (e: any) {
			res.status(400).json({
				success: false,
				code: 400,
				message: e.message,
			});
		}
	},
);

export default adminRouter;
