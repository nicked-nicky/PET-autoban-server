// src/database/crud/review.ts
import { DatabaseError, ValidationError } from "../../errors/instances";
import Review, {
	ReviewAttributes,
	ReviewCreationAttributes,
} from "../models/Review";

export async function createReview(data: ReviewCreationAttributes) {
	if (!data.body || data.rating === undefined) {
		throw new ValidationError("Missing required review fields");
	}
	if (data.rating < 0 || data.rating > 5) {
		throw new ValidationError("Rating must be between 0 and 5");
	}

	try {
		const review = await Review.create(data);
		return review;
	} catch (e: any) {
		throw new DatabaseError(`Failed to create review: ${e.message}`);
	}
}

export async function getReviewById(id: number) {
	const review = await Review.findByPk(id);
	if (!review) throw new DatabaseError(`Review with id ${id} not found`);
	return review;
}

export async function getReviews(limit = 20, offset = 0, issuerId?: number) {
	const where = issuerId ? { issuerId } : {};
	try {
		const reviews = await Review.findAll({
			where,
			limit,
			offset,
			order: [["createdAt", "DESC"]],
		});
		return reviews;
	} catch (e: any) {
		throw new DatabaseError(`Failed to fetch reviews: ${e.message}`);
	}
}

export async function updateReview(
	id: number,
	data: Partial<ReviewAttributes>,
) {
	const review = await Review.findByPk(id);
	if (!review) throw new DatabaseError(`Review with id ${id} not found`);

	if (data.rating !== undefined && (data.rating < 0 || data.rating > 5)) {
		throw new ValidationError("Rating must be between 0 and 5");
	}

	try {
		await review.update(data);
		return review;
	} catch (e: any) {
		throw new DatabaseError(`Failed to update review: ${e.message}`);
	}
}

export async function deleteReview(id: number) {
	const review = await Review.findByPk(id);
	if (!review) throw new DatabaseError(`Review with id ${id} not found`);

	try {
		await review.destroy();
		return true;
	} catch (e: any) {
		throw new DatabaseError(`Failed to delete review: ${e.message}`);
	}
}
