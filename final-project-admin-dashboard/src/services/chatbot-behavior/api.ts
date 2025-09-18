import { publicEnv } from "@/config/env";
import axios from "axios";

// const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
const BASE_URL = publicEnv.API_BASE_URL;

const api = axios.create({
  baseURL: BASE_URL, // dynamic server URL
  timeout: 60000, // 60s timeout
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  response => response.data,
  error => {
    console.error("API Error:", error);
    return Promise.reject(error);
  }
);

export default api;
