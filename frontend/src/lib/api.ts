import axios from "axios";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Authorization: "Basic dGVzdC1jbGllbnQ6MTIz",
  },
});

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      error.apiResponse = error.response.data;
    }
    return Promise.reject(error?.apiResponse || error);
  }
);
