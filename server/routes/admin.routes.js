import express from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import {
  adminlogin,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllOrders,
  getAllUsers,
  updateOrderStatus,
} from "../controllers/admin.controller.js";
import { productUploadMiddleware } from "../middleware/upload.js";

const adminRouter = express.Router();

adminRouter.get("/test", auth, admin, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Welcome to the admin dashboard!",
    user: {
      id: req.userId,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

// Admin-only - Authentication
adminRouter.post("/login", adminlogin);

// Admin-only - All registered users
adminRouter.get("/all-users", auth, admin, getAllUsers);

// Admin-only routes - Products
adminRouter.post(
  "/create-product",
  auth,
  admin,
  productUploadMiddleware,
  createProduct
);
adminRouter.put(
  "/:id",
  auth,
  admin,
  productUploadMiddleware,
  updateProduct
);
adminRouter.delete("/:id", auth, admin, deleteProduct);

// Admin Routes - Orders list
adminRouter.get("/allorders", auth, admin, getAllOrders);
adminRouter.patch("/update-order/:id", auth, admin, updateOrderStatus);

export default adminRouter;