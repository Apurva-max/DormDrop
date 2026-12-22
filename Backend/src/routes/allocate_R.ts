import { Router } from "express";
import { allocate_machine } from "../controllers/allocate_C.js";
import { authenticate } from "../middleware/auth_M.js";
const router = Router();


router.use(authenticate);

router.post("/allocate", allocate_machine);


export default router;