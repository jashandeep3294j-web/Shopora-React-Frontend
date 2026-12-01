import axios from "axios";

const categoryApi = axios.create({
  baseURL: "http://192.168.1.64:9000/api/v1/categories",
  headers: {
    "Content-Type": "application/json",
  },
});

categoryApi.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default categoryApi;