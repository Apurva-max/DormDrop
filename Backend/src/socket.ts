import {Server as HttpServer} from "node:http";
import {Server as SockerServer} from "socket.io";

let io: SockerServer | null = null;

const allowed_Origins = [
    "https://localhost:5173",
    "https://dorm-drop-frontend.vercel.app",
    "https://dorm-drop-frontend-fl6emhiqb-apurva-maxs-projects.vercel.app"
];

export const initSocket = (server: HttpServer) => {



    io = new SockerServer(server, {
        cors: {
            origin: allowed_Origins,
            methods: ["GET", "POST"],
        }
    })

    io.on("connection", (socket) => {
        console.log("User Connected:", socket.id);

        socket.on("disconnect", () => {
            console.log("User disconnected:", socket.id)
        })
    });

    return io;
}

export const getIo = () => {

    if(!io){
        throw new Error("Socket.io has not been initialized");
    }

    return io;
}