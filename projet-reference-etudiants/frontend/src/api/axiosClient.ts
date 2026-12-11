import axios, { type AxiosError } from "axios";

interface ApiErrorBody {
  message?: string;
  fieldErrors?: Record<string, string>;
}

/**
 * Erreur normalisée, identique pour toutes les pages.
 * status = 0 signifie que le serveur est injoignable (backend arrêté, CORS, mauvais port...).
 */
export interface ApiError {
  status: number;
  message: string;
  fieldErrors: Record<string, string>;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Intercepteur de réponse : transforme les erreurs Axios en ApiError simple,
 * pour que les composants n'aient jamais à manipuler error.response?.data.
 */
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    const status = error.response?.status ?? 0;
    const body = error.response?.data;

    const apiError: ApiError = {
      status,
      message:
        body?.message ??
        (status === 0
          ? "Impossible de joindre le serveur. Vérifiez que le backend est démarré sur le bon port."
          : "Une erreur est survenue."),
      fieldErrors: body?.fieldErrors ?? {},
    };

    return Promise.reject(apiError);
  },
);

export function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === "object" &&
    value !== null &&
    "status" in value &&
    "message" in value
  );
}

export default api;
