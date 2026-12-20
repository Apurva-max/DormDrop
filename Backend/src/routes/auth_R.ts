import { Router } from "express";
import { login, signUp } from "../controllers/auth_C.js";

const router = Router();

router.post("/signup", signUp);
router.post("/login", login);

export default router;