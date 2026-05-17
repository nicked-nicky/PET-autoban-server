// src/index.ts
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { Response } from "express";
import jwt from "jsonwebtoken";
import { join } from "path";
import { JWT_SECRET } from "./config";
import sequelize from "./database/utils/sequelize";
import { AuthRequest } from "./middlewares/auth";
import adminRouter from "./routes/admin";
import authRouter from "./routes/auth";
import profileRouter from "./routes/profile";
import requestRouter from "./routes/requests";
import reviewRouter from "./routes/reviews";

// Database associations (defined once)

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json());
app.use(cookieParser()); // ✅ Parse httpOnly cookies
app.use(
	cors({
		origin: process.env.CLIENT_URL || "http://localhost:5173",
		credentials: true,
	}),
);
app.use("/uploads", express.static(join(process.cwd(), "uploads")));

// Routes
app.use("/auth", authRouter);
app.use("/profile", profileRouter);
app.use("/reviews", reviewRouter);
app.use("/requests", requestRouter);
app.use("/admin", adminRouter);

app.get("/auth/me", (req: AuthRequest, res: Response) => {
	const cookieToken = req.cookies?.token?.replace("Bearer ", "");
	if (!cookieToken) {
		return res
			.status(401)
			.json({ success: false, code: 401, message: "Not authenticated" });
	}
	try {
		const payload = jwt.verify(
			cookieToken,
			JWT_SECRET,
		) as AuthRequest["user"];
		if (!payload) {
			throw new Error("Empty token");
		}
		res.json({
			success: true,
			code: 200,
			user: {
				id: payload.id,
				email: payload.email,
				role: payload.role,
				firstName: payload.firstName,
				lastName: payload.lastName,
			},
		});
	} catch (e) {
		console.log(e);
		res.status(401).json({
			success: false,
			code: 401,
			message: "Invalid token",
		});
	}
});

app.get("/health", (_, res) => res.json({ status: "ok" }));

sequelize
	.sync({ force: false })
	.then(() =>
		app.listen(PORT, "0.0.0.0", () => console.log(`✅ Server on :${PORT}`)),
	)
	.catch((err) => {
		console.error("❌ DB sync failed:", err);
		process.exit(1);
	});
