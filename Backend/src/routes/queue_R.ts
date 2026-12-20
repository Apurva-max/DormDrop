import { Router } from "express";
import { get_queue, join_queue } from "../controllers/queue_C.js";
import { authenticate } from "../middleware/auth_M.js";

const router = Router();


router.use(authenticate);

router.post("/join", join_queue);
router.get("/all", get_queue);

export default router;