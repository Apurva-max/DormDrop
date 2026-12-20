import { Router } from "express";
import { allocate_machine } from "../controllers/allocate_C.js";
import { authenticate } from "../middleware/auth_M.js";
const router = Router();

router.post("/allocate", allocate_machine);

router.use(authenticate);

export default router;