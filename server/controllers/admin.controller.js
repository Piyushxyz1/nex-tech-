import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import User from "../models/user.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
const parseFormValue = (value) => {
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};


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


const cleanupCloudinaryIds = async (publicIds = []) => {
  const uniqueIds = [...new Set(publicIds.filter(Boolean))];
  if (!uniqueIds.length) return;

  await Promise.allSettled(
    uniqueIds.map((publicId) => cloudinary.uploader.destroy(publicId))
  );
};

// =========================
// CREATE PRODUCT
// Admin Only
// =========================

export const createProduct = async (req, res) => {
  const newlyUploadedPublicIds = [];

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
      description,
      specifications,
      features,
      highlights,
      warranty,
      delivery,
      inTheBox,
      galleryImageUrls,
      galleryImages: rawGalleryImages,
      isActive,
    } = req.body;

    if (
      !name?.trim() ||
      !category?.trim() ||
      !brand?.trim() ||
      price === undefined ||
      stock === undefined ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required product fields.",
      });
    }

    const mainFile = req.files?.image?.[0];
    if (!mainFile) {
      return res.status(400).json({
        success: false,
        message: "Please upload a product image.",
      });
    }

    // 1. Upload main image to Cloudinary
    const uploadedImage = await uploadToCloudinary(
      mainFile.buffer,
      "product-images"
    );
    newlyUploadedPublicIds.push(uploadedImage.publicId);

    // 2. Upload gallery files to Cloudinary in parallel
    const galleryFiles = req.files?.galleryImages || [];
    const uploadedGallery = await Promise.all(
      galleryFiles.map((file) =>
        uploadToCloudinary(file.buffer, "product-images/gallery")
      )
    );
    uploadedGallery.forEach((item) => {
      newlyUploadedPublicIds.push(item.publicId);
    });

    // 3. Merge uploaded gallery URLs + any optional external gallery URLs
    const parsedExternalUrls = parseFormValue(galleryImageUrls ?? rawGalleryImages);
    const externalGalleryUrls = Array.isArray(parsedExternalUrls)
      ? parsedExternalUrls
      : [];

    const galleryImages = [
      ...new Set([
        ...uploadedGallery.map((item) => item.url),
        ...externalGalleryUrls,
      ]),
    ];

    const galleryImagePublicIds = uploadedGallery.map((item) => item.publicId);

    const parsedOffer = parseFormValue(onOffer);
    const parsedActive = parseFormValue(isActive);

    const product = await Product.create({
      name: name.trim(),
      category: category.trim(),
      brand: brand.trim(),
      price: Number(price),
      originalPrice:
        originalPrice !== undefined && originalPrice !== ""
          ? Number(originalPrice)
          : null,
      discount: discount !== undefined && discount !== "" ? Number(discount) : 0,
      onOffer: typeof parsedOffer === "boolean" ? parsedOffer : parsedOffer === "true",
      rating: rating !== undefined && rating !== "" ? Number(rating) : 0,
      stock: Number(stock),

      image: uploadedImage.url,
      imagePublicId: uploadedImage.publicId,

      description: description.trim(),
      specifications: parseFormValue(specifications) || {},
      features: parseFormValue(features) || [],
      highlights: parseFormValue(highlights) || [],
      warranty: warranty?.trim() || "",
      delivery: delivery?.trim() || "",
      inTheBox: parseFormValue(inTheBox) || [],

      galleryImages,
      galleryImagePublicIds,
      isActive:
        typeof parsedActive === "boolean" ? parsedActive : parsedActive !== "false",
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
    console.error("Create Product Error:", error);

    await cleanupCloudinaryIds(newlyUploadedPublicIds);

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
  const newlyUploadedPublicIds = [];

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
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
        updateData[field] = parseFormValue(req.body[field]);
      }
    }

    if (
      updateData.name !== undefined &&
      (typeof updateData.name !== "string" || !updateData.name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Product name cannot be empty.",
      });
    }

    const oldImagePublicId = product.imagePublicId;
    const oldGalleryPublicIds = [...(product.galleryImagePublicIds || [])];

    // Upload replacement main image if provided
    const mainFile = req.files?.image?.[0];
    let uploadedMainImage = null;
    if (mainFile) {
      uploadedMainImage = await uploadToCloudinary(
        mainFile.buffer,
        "product-images"
      );
      newlyUploadedPublicIds.push(uploadedMainImage.publicId);
      updateData.image = uploadedMainImage.url;
      updateData.imagePublicId = uploadedMainImage.publicId;
    }

    // Upload new gallery images if provided
    const galleryFiles = req.files?.galleryImages || [];
    if (galleryFiles.length > 0) {
      const uploadedGallery = await Promise.all(
        galleryFiles.map((file) =>
          uploadToCloudinary(file.buffer, "product-images/gallery")
        )
      );
      uploadedGallery.forEach((item) => {
        newlyUploadedPublicIds.push(item.publicId);
      });

      const existingGalleryUrls = Array.isArray(updateData.galleryImages)
        ? updateData.galleryImages
        : product.galleryImages || [];

      updateData.galleryImages = [
        ...new Set([
          ...existingGalleryUrls,
          ...uploadedGallery.map((item) => item.url),
        ]),
      ];

      updateData.galleryImagePublicIds = [
        ...new Set([
          ...oldGalleryPublicIds,
          ...uploadedGallery.map((item) => item.publicId),
        ]),
      ];
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    Object.assign(product, updateData);
    await product.save();

    // Delete replaced main image only after DB save succeeds
    if (
      uploadedMainImage &&
      oldImagePublicId &&
      oldImagePublicId !== uploadedMainImage.publicId
    ) {
      await cleanupCloudinaryIds([oldImagePublicId]);
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    console.error("Update Product Error:", error);

    await cleanupCloudinaryIds(newlyUploadedPublicIds);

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
