// src/routes/requests.ts
import { Router } from "express";
import {
	createRequest,
	getAllRequests,
	getRequestById,
	getRequestsByEmail,
	syncRequestsToUser,
} from "../database/crud/request";
import {
	AuthRequest,
	verifyToken,
	verifyTokenOptional,
} from "../middlewares/auth";
import { requireRole } from "../middlewares/rbac";
import { upload } from "../middlewares/upload";

const requestRouter = Router();

// 🔒 Public: create request - server attaches userId if authenticated
requestRouter.post(
	"/",
	verifyTokenOptional,
	upload,
	async (req: AuthRequest, res) => {
		try {
			const { name, phone, email, problemDescription } = req.body;
			const files = (req.files as any[])?.map((f) => f.filename) || [];
			const request = await createRequest({
				name,
				phone,
				email,
				problemDescription,
				userId: req.user?.id,
				files: files.length > 0 ? files : undefined,
			});
			res.status(201).json({ success: true, code: 201, data: request });
		} catch (e: any) {
			res.status(400).json({
				success: false,
				code: 400,
				message: e.message,
			});
		}
	},
);

requestRouter.get("/my", verifyToken, async (req: AuthRequest, res) => {
	try {
		const requests = await getRequestsByEmail(req.user!.email);
		res.json({ success: true, code: 200, data: requests });
	} catch (e: any) {
		res.status(500).json({ success: false, code: 500, message: e.message });
	}
});

requestRouter.get("/", verifyToken, requireRole("admin"), async (req, res) => {
	try {
		const { limit, offset, email } = req.query;
		const requests = await getAllRequests(
			Number(limit) || 50,
			Number(offset) || 0,
			email as string,
		);
		res.json({ success: true, code: 200, data: requests });
	} catch (e: any) {
		res.status(500).json({ success: false, code: 500, message: e.message });
	}
});

requestRouter.get(
	"/:id",
	verifyToken,
	requireRole("admin"),
	async (req, res) => {
		try {
			const request = await getRequestById(Number(req.params.id));
			res.json({ success: true, code: 200, data: request });
		} catch (e: any) {
			res.status(404).json({
				success: false,
				code: 404,
				message: e.message,
			});
		}
	},
);

requestRouter.post("/sync", verifyToken, async (req: AuthRequest, res) => {
	try {
		const { updated } = await syncRequestsToUser(
			req.user!.id,
			req.user!.email,
		);
		res.json({
			success: true,
			code: 200,
			message: `Synced ${updated} requests`,
		});
	} catch (e: any) {
		res.status(500).json({ success: false, code: 500, message: e.message });
	}
});

requestRouter.delete("/:id", verifyToken, async (req: AuthRequest, res) => {
	try {
		const requestId = Number(req.params.id);
		const request = await getRequestById(requestId);
		console.log(request);

		// ✅ Only allow deletion if request belongs to authenticated user
		if (request.userId !== req.user?.id && req.user?.role !== "admin") {
			return res.status(403).json({
				success: false,
				code: 403,
				message: "Forbidden: Cannot delete this request",
			});
		}

		await request.destroy();
		res.json({ success: true, code: 200, message: "Request deleted" });
	} catch (e: any) {
		res.status(400).json({ success: false, code: 400, message: e.message });
	}
});

export default requestRouter;
