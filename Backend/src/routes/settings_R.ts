import { Router } from "express";
import { authenticate } from "../middleware/auth_M.js";
import { get_settings, update_settings } from "../controllers/settings_C.js";

const router = Router();
router.use(authenticate);

router.get("/all", get_settings);
router.put("/update", update_settings);

export default router;