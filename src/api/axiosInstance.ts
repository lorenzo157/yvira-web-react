import axios from "axios";
import { toast } from "sonner";
import { apiErrorMessage } from "../utils/apiErrorMessage";

const api = axios.create({
  baseURL: process.env.REACT_APP_BASE_URL,
  withCredentials: true,
  headers: {
    "ngrok-skip-browser-warning": "true",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error?.config?.url ?? "";
    const status = error?.response?.status;
    if (status === 401 && !url.includes("/auth/login")) {
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    if (status === 403) {
      toast.error("Usted no tiene permisos para realizar esta acción.");
    }
    // Something the page needed to show did not arrive. The id leaves only one message if several fail together
    const isPageData = error?.config?.method === "get" && !url.includes("/auth/");
    if (isPageData && status !== 401 && status !== 403) {
      toast.error(
        apiErrorMessage(error, "No se pudo cargar la información. Intente nuevamente más tarde."),
        { id: "load-error" },
      );
    }
    return Promise.reject(error);
  },
);

export default api;
