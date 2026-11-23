import express from "express";
import { configDotenv } from "dotenv";
import authRoutes from "./routes/user.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import cartRoutes from "./routes/cart.routes.js"
import orderRoutes from "./routes/order.routes.js"
import connectDB from "./database/db.js";
import cors from "cors"
import adminRouter from "./routes/admin.routes.js";
import productRoutes from "./routes/product.routes.js";

configDotenv()

const app = express();
app.use(
  cors({
    origin: [
      process.env.admin_url,
      process.env.frontend_url,
      "http://localhost:5173",
      "http://localhost:5174",
    ],
    credentials: true,
  })
);
const PORT = process.env.PORT || 8000;

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Server is running",
    });
});
app.use("/api", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/products", productRoutes);
app.use('/api/admin',adminRouter)

app.listen(PORT, "0.0.0.0", async () => {
  try {
    await connectDB();
    console.log(`Server running on port ${PORT}`);
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
});
