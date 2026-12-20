import {Server as HttpServer} from "node:http";
import {Server as SockerServer} from "socket.io";

let io: SockerServer | null = null;

export const initSocket = (server: HttpServer) => {

    io = new SockerServer(server, {
        cors: {
            origin: "http://localhost:5173",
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