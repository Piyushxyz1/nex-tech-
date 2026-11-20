import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    brand: {
      type: String,
      required: true,
      trim: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    originalPrice: {
      type: Number,
      default: null,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    onOffer: {
      type: Boolean,
      default: false,
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    image: {
      type: String,
      required: true,
    },
    imagePublicId: {
  type: String,
  default: "",
},

    description: {
      type: String,
      required: true,
    },

    specifications: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    features: {
      type: [String],
      default: [],
    },

    highlights: {
      type: [String],
      default: [],
    },

    warranty: {
      type: String,
      default: "",
    },

    delivery: {
      type: String,
      default: "",
    },

    inTheBox: {
      type: [String],
      default: [],
    },

    galleryImages: {
      type: [String],
      default: [],
    },
    galleryImagePublicIds: {
  type: [String],
  default: [],
},

    isActive: {
      type: Boolean,
      default: true,
    },

    legacyId: {
      type: Number,
      unique: true,
      sparse: true,
    },
  },

  {
    timestamps: true,
  },
);

const Product = mongoose.model("Product", productSchema);

export default Product;
