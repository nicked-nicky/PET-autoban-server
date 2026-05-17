import path from "path";

export const PORT = Number(process.env.PORT) || 3000;
export const JWT_SECRET =
	process.env.JWT_SECRET || "fallback_development_jwt_secret_key";
export const JWT_EXPIRES_IN = "24h";
export const UPLOAD_BASE_URL =
	process.env.UPLOAD_BASE_URL || `http://localhost:${PORT}/uploads/`;
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
