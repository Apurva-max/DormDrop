import { createServer } from "node:http";
import app from "./app.js";
import { initSocket } from "./socket.js";
import { prisma } from "./config/db.js";
import { recover_running } from "./services/cycle_recovery.js";
import { recover_reservation } from "./services/reservation.js";

const PORT = process.env.PORT || 5000;

const httpServer = createServer(app);

initSocket(httpServer);

const startServer = async () => {

    try {
        
        await prisma.$connect();

        console.log("PostgreSQL connected successfully");

        await recover_running();

        await recover_reservation();

        httpServer.listen(PORT, () => {
            console.log(`DormDrop server is running on port ${PORT}`)
        })

    } catch (error) {
        
        console.error("Database connection failed:", error);
        process.exit();
    }
}

startServer();