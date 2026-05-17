import { Router } from "express";
import { login } from "../api/login";
import logout from "../api/logout";
import { register } from "../api/register";

const authRouter = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.post("/logout", logout);

export default authRouter;
