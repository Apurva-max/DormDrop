import {io} from "socket.io-client";

export const socket = io("https://dormdrop-production-f0ca8f16.up.railway.app/", {
    autoConnect: false
})