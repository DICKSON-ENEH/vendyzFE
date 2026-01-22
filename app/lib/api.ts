import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => api.post("/auth/register", data),
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
};

export const productsAPI = {
  getAll: () => api.get("/products"),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (data: any) => api.post("/products", data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  updateStock: (id: string, quantity: number) =>
    api.post(`/products/${id}/stock`, { quantity }),
};

export const ordersAPI = {
  create: (data: { items: Array<{ productId: string; quantity: number }> }) =>
    api.post("/orders", data),
  getAll: () => api.get("/orders"),
  getById: (id: string) => api.get(`/orders/${id}`),
  updateStatus: (id: string, status: string) =>
    api.put(`/orders/${id}/status`, { status }),
};

export const paymentsAPI = {
  create: (data: { orderId: string; amount: number; paymentMethod: string }) =>
    api.post("/payments", data),
  process: (data: {
    paymentId: string;
    cardNumber: string;
    cardholderName: string;
    expiryDate: string;
    cvv: string;
  }) => api.post("/payments/process", data),
  getById: (id: string) => api.get(`/payments/${id}`),
  getByOrderId: (orderId: string) => api.get(`/payments/order/${orderId}`),
  refund: (id: string) => api.post(`/payments/${id}/refund`),
};
