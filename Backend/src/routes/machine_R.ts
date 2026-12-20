import { Router } from "express";
import { create, getAll } from "../controllers/machine_C.js";
import { authenticate } from "../middleware/auth_M.js";

const router = Router();
router.use(authenticate);

router.post("/create", create);
router.get("/all", getAll);


export default router;