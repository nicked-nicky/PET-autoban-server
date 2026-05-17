import multer from "multer";
import path from "path";
import { UPLOAD_DIR } from "../config";

const storage = multer.diskStorage({
	destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
	filename: (_req, file, cb) =>
		cb(
			null,
			`${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`,
		),
});

export const upload = multer({
	storage,
	limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
	fileFilter: (_req, file, cb) => {
		const allowed = ["image/jpeg", "image/png"];
		if (allowed.includes(file.mimetype)) cb(null, true);
		else cb(new Error("Only JPEG, PNG, or WEBP images are allowed"));
	},
}).array("images", 5);
