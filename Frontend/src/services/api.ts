import axios from "axios";

const API = axios.create({
    baseURL: "https://dormdrop-production-f0ca8f16.up.railway.app/api",
})

API.interceptors.request.use((config) => {

    const token = sessionStorage.getItem("token");

    if(token){
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
})

export default API;