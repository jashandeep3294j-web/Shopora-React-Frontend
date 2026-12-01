import axios from "axios";

const reviewApi = axios.create({
  baseURL: "http://192.168.1.64:9000/api/v1/reviews",
  headers: {
    "Content-Type": "application/json",
  },
});

reviewApi.interceptors.request.use(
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

export default reviewApi;