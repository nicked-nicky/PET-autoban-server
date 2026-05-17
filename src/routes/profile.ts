// src/routes/profile.ts
import { Router } from "express";
import { getProfile } from "../api/profile";
import { verifyToken } from "../middlewares/auth";

const profileRouter = Router();

profileRouter.get("/", verifyToken, getProfile);

export default profileRouter;
