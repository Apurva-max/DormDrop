import { Router } from "express";
import { start_cycle } from "../controllers/cycle_C.js";
import { authenticate } from "../middleware/auth_M.js";

const router = Router();
router.use(authenticate);

router.post("/start", start_cycle);

export default router;