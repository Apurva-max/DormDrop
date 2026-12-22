import express from "express";
import cors from "cors";
import machineRoutes from "./routes/machine_R.js";
import cycleRoutes from "./routes/cycle_R.js";
import queueRoutes from "./routes/queue_R.js"
import allocateRoutes from "./routes/allocate_R.js";
import authRoutes from "./routes/auth_R.js";
import notification_Routes from "./routes/notification_R.js";
import settings_Routes from "./routes/settings_R.js";
const app = express();

const allowed_Origins = [
  "https://localhost:5173",
  "https://dorm-drop-frontend.vercel.app",
  "https://dorm-drop-frontend-fl6emhiqb-apurva-maxs-projects.vercel.app"
];
app.use(cors({
    origin: allowed_Origins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true
}));

app.use(express.json());

app.use("/api/machines", machineRoutes);

app.use("/api/cycles", cycleRoutes);
app.use("/api/queue", queueRoutes)
app.use('/api/allocation', allocateRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/notifications", notification_Routes);
app.use("/api/settings", settings_Routes);

app.get("/", (req, res) => {
    res.send("DormDrop Backend is running");
})


export default app;