import User from "../models/user.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// =========================
// ADMIN LOGIN
// =========================

export const adminlogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (user.role !== "admin" || !user.role) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized Access",
      });
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Create JWT
    const token = jwt.sign(
      {
        userId: user._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      role: user.role,
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// =========================
// All registered Users
// =========================

export const getAllUsers = async (req, res) => {
  try {
    const getUsers = await User.find({});
    res.status(200).json(getUsers);
  } catch (error) {
    res.status(500).json({ message: "internal server error" });
    console.log(error);
  }
};

// =========================
// CREATE PRODUCT
// Admin Only
// =========================
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      brand,
      price,
      originalPrice,
      discount,
      onOffer,
      rating,
      stock,
      image,
      description,
      specifications,
      features,
      highlights,
      warranty,
      delivery,
      inTheBox,
      galleryImages,
    } = req.body;

    if (
      !name?.trim() ||
      !category?.trim() ||
      !brand?.trim() ||
      price === undefined ||
      stock === undefined ||
      !image?.trim() ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required product fields.",
      });
    }

    const product = await Product.create({
      name: name.trim(),
      category: category.trim(),
      brand: brand.trim(),
      price,
      originalPrice,
      discount,
      onOffer,
      rating,
      stock,
      image: image.trim(),
      description: description.trim(),
      specifications,
      features,
      highlights,
      warranty,
      delivery,
      inTheBox,
      galleryImages,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
    console.error("Create Product Error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create product.",
    });
  }
};

// =========================
// UPDATE PRODUCT
// Admin Only
// =========================
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const allowedFields = [
      "name",
      "category",
      "brand",
      "price",
      "originalPrice",
      "discount",
      "onOffer",
      "rating",
      "stock",
      "image",
      "description",
      "specifications",
      "features",
      "highlights",
      "warranty",
      "delivery",
      "inTheBox",
      "galleryImages",
      "isActive",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    if (updateData.name !== undefined && !updateData.name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Product name cannot be empty.",
      });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    console.error("Update Product Error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update product.",
    });
  }
};

// =========================
// DELETE PRODUCT
// Admin Only
// Soft delete: keeps old order references safe
// =========================
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
      { new: true },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product.",
    });
  }
};

/*
  GET ALL ORDERS (ADMIN)
  GET /api/admin/orders
*/
export const getAllOrders = async (req, res) => {
  try {
    // Fetch all orders, sort by latest, and populate user info (name/email)
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .populate("userId", "name email"); // Adjust fields based on what your User model has

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get All Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders",
    });
  }
};

/*
  UPDATE ORDERS (ADMIN)
  GET /api/admin/updatestatus
*/

export const updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  const {id} = req.params
  console.log(id);

  try {
    const updateOrder = await Order.findByIdAndUpdate(
      id,
      { orderStatus: status },
      {
        new: true,
        runValidators: true,
      },
    );

    if (updateOrder) {
      return res
        .status(200)
        .json({ message: "Order Status Updated Succesfully" });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
