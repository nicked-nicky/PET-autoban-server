// src/routes/reviews.ts
import { Router } from "express";
import { getReviews } from "../database/crud/review";

const reviewRouter = Router();

// Public: get reviews
reviewRouter.get("/", async (req, res) => {
	try {
		const { limit, offset, issuerId } = req.query;
		const reviews = await getReviews(
			Number(limit) || 20,
			Number(offset) || 0,
			issuerId ? Number(issuerId) : undefined,
		);
		res.json({ success: true, code: 200, data: reviews });
	} catch (e: any) {
		res.status(500).json({ success: false, code: 500, message: e.message });
	}
});

export default reviewRouter;
