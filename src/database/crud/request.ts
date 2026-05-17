import { DatabaseError, ValidationError } from "../../errors/instances";
import Requests from "../models/Requests";

const normalizePhone = (phone: string): string => {
	const cleaned = phone.replace(/[\s()-]/g, "");
	if (cleaned.startsWith("8") && cleaned.length === 11)
		return "+7" + cleaned.slice(1);
	if (cleaned.startsWith("+7")) return cleaned;
	if (cleaned.startsWith("7")) return "+" + cleaned;
	throw new ValidationError("Invalid phone format. Use +7XXXXXXXXXX");
};

export async function createRequest(data: {
	userId?: number;
	name: string;
	phone: string;
	email: string; // 🔒 Required - never undefined
	problemDescription?: string;
	files?: string[];
	status: "pending" | "confirmed";
}) {
	// Validate required fields
	if (!data.email || !data.phone || !data.name) {
		throw new ValidationError("Email, phone, and name are required");
	}
	if (!/^\+7\d{10}$/.test(data.phone)) {
		throw new ValidationError("Invalid Russian phone format");
	}

	try {
		// ✅ Type-safe: email is guaranteed string, userId optional
		const request = await Requests.create({
			name: data.name,
			phone: data.phone,
			email: data.email,
			userId: data.userId,
			problemDescription: data.problemDescription,
			files: data.files,
			status: (data.status = "pending"),
		});
		return request;
	} catch (e: any) {
		throw new DatabaseError(`Failed to create request: ${e.message}`);
	}
}

export async function getRequestById(id: number) {
	const req = await Requests.findByPk(id);
	if (!req) throw new DatabaseError(`Request with id ${id} not found`);
	return req;
}

export async function getRequestsByEmail(email: string) {
	try {
		return await Requests.findAll({
			where: { email },
			order: [["createdAt", "DESC"]],
		});
	} catch (e: any) {
		throw new DatabaseError(
			`Failed to fetch requests by email: ${e.message}`,
		);
	}
}

export async function getAllRequests(limit = 50, offset = 0, email?: string) {
	try {
		return await Requests.findAll({
			where: email ? { email } : {},
			limit,
			offset,
			order: [["createdAt", "DESC"]],
		});
	} catch (e: any) {
		throw new DatabaseError(`Failed to fetch requests: ${e.message}`);
	}
}

export async function syncRequestsToUser(userId: number, email: string) {
	try {
		const [updated] = await Requests.update(
			{ userId },
			{ where: { email: email } },
		);
		return { updated };
	} catch (e: any) {
		throw new DatabaseError(`Failed to sync requests: ${e.message}`);
	}
}
