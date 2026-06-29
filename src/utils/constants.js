// src/utils/constants.js

export const API_URL = "http://localhost:8081/api";

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  SIGNUP: "/signup",
  RESTAURANTS: "/restaurants",
  RESTAURANT_DETAIL: "/restaurants/:id",
  CART: "/cart",
  CHECKOUT: "/checkout",
  ORDERS: "/orders",
  PROFILE: "/profile",
  OWNER_DASHBOARD: "/owner/dashboard",
  OWNER_RESTAURANTS: "/owner/restaurants",
  OWNER_MENU: "/owner/menu/:restaurantId",
  DRIVER_DASHBOARD: "/driver/dashboard",
  ADMIN_DASHBOARD: "/admin/dashboard",
};

export const ROLES = {
  CUSTOMER: "CUSTOMER",
  RESTAURANT_OWNER: "RESTAURANT_OWNER",
  DELIVERY_DRIVER: "DELIVERY_DRIVER",
  ADMIN: "ADMIN",
};

export const ORDER_STATUS = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  PREPARING: "PREPARING",
  OUT_FOR_DELIVERY: "OUT_FOR_DELIVERY",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
};

export const ORDER_STATUS_LABELS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const ORDER_STATUS_COLORS = {
  PENDING: "yellow",
  CONFIRMED: "blue",
  PREPARING: "orange",
  OUT_FOR_DELIVERY: "purple",
  DELIVERED: "green",
  CANCELLED: "red",
};

export const FOOD_CATEGORIES = [
  "All", "Burgers", "Pizza", "Sushi",
  "Chinese", "Indian", "Mexican",
  "Italian", "Thai", "Desserts", "Drinks",
];

export const PAYMENT_METHODS = ["CASH_ON_DELIVERY", "CARD", "WALLET"];

export const DELIVERY_FEE = 2.99;
export const TAX_RATE = 0.08;

export const TOKEN_KEY = "food_delivery_token";
export const USER_KEY = "food_delivery_user";
