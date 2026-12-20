import { Router } from "express";
import { clear_notification, delete_notification, get_notifications, notification_read } from "../controllers/notifications_C.js";
import { authenticate } from "../middleware/auth_M.js";

const router = Router();

router.use(authenticate);

router.get("/all", get_notifications);
router.patch("/:id/read", notification_read);
router.delete("/all", clear_notification);
router.delete("/:id", delete_notification);



export default router;