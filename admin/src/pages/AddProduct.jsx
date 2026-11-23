import { useEffect, useState } from "react";
import api from "../services/api";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_GALLERY_FILES = 6;

const initialForm = {
  name: "",
  category: "",
  brand: "",
  price: "",
  originalPrice: "",
  discount: "0",
  onOffer: false,
  stock: "",
  description: "",
  specifications: "{}",
  features: "",
  highlights: "",
  warranty: "",
  delivery: "",
  inTheBox: "",
  galleryImageUrls: "",
  isActive: true,
};

const linesToArray = (value) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const validateImageFile = (file) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Only JPG, PNG, and WEBP images are allowed.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return `"${file.name}" exceeds the 5 MB size limit.`;
  }
  return null;
};

export default function AddProduct() {
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }

    const imageUrl = URL.createObjectURL(image);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [image]);

  useEffect(() => {
    if (!galleryFiles.length) {
      setGalleryPreviews([]);
      return;
    }

    const urls = galleryFiles.map((file) => URL.createObjectURL(file));
    setGalleryPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [galleryFiles]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (event) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    const errorMsg = validateImageFile(selectedFile);
    if (errorMsg) {
      setMessage({ type: "error", text: errorMsg });
      event.target.value = "";
      return;
    }

    setImage(selectedFile);
    setMessage({ type: "", text: "" });
  };

  const handleGalleryFilesChange = (event) => {
    const pickedFiles = Array.from(event.target.files || []);
    if (!pickedFiles.length) return;

    const combined = [...galleryFiles, ...pickedFiles];
    if (combined.length > MAX_GALLERY_FILES) {
      setMessage({
        type: "error",
        text: `You can upload up to ${MAX_GALLERY_FILES} gallery images.`,
      });
      event.target.value = "";
      return;
    }

    for (const file of pickedFiles) {
      const errorMsg = validateImageFile(file);
      if (errorMsg) {
        setMessage({ type: "error", text: errorMsg });
        event.target.value = "";
        return;
      }
    }

    setGalleryFiles(combined);
    setMessage({ type: "", text: "" });
    event.target.value = "";
  };

  const removeGalleryFile = (indexToRemove) => {
    setGalleryFiles((previous) =>
      previous.filter((_, index) => index !== indexToRemove)
    );
  };

  const resetFormState = () => {
    setForm(initialForm);
    setImage(null);
    setGalleryFiles([]);
    setMessage({ type: "", text: "" });

    const mainInput = document.getElementById("product-image");
    if (mainInput) mainInput.value = "";

    const galleryInput = document.getElementById("gallery-images-input");
    if (galleryInput) galleryInput.value = "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage({ type: "", text: "" });

    if (!image) {
      setMessage({
        type: "error",
        text: "Please select a main product image.",
      });
      return;
    }

    let specifications;

    try {
      specifications = JSON.parse(form.specifications || "{}");

      if (
        !specifications ||
        typeof specifications !== "object" ||
        Array.isArray(specifications)
      ) {
        throw new Error("Specifications must be a JSON object.");
      }
    } catch {
      setMessage({
        type: "error",
        text: 'Specifications must be valid JSON, for example: {"Color":"Black","Weight":"1 kg"}',
      });
      return;
    }

    const parsedGalleryUrls = linesToArray(form.galleryImageUrls);
    const invalidGalleryUrl = parsedGalleryUrls.find(
      (url) => !isValidHttpUrl(url)
    );

    if (invalidGalleryUrl) {
      setMessage({
        type: "error",
        text: `Invalid gallery image URL: "${invalidGalleryUrl}". Use full http:// or https:// links.`,
      });
      return;
    }

    const formData = new FormData();

    formData.append("image", image);

    galleryFiles.forEach((file) => {
      formData.append("galleryImages", file);
    });

    formData.append("galleryImageUrls", JSON.stringify(parsedGalleryUrls));
    formData.append("name", form.name.trim());
    formData.append("category", form.category.trim());
    formData.append("brand", form.brand.trim());
    formData.append("price", form.price);

    if (form.originalPrice !== "") {
      formData.append("originalPrice", form.originalPrice);
    }

    formData.append("discount", form.discount || "0");
    formData.append("onOffer", String(form.onOffer));
    formData.append("stock", form.stock);
    formData.append("description", form.description.trim());
    formData.append("specifications", JSON.stringify(specifications));
    formData.append("features", JSON.stringify(linesToArray(form.features)));
    formData.append("highlights", JSON.stringify(linesToArray(form.highlights)));
    formData.append("inTheBox", JSON.stringify(linesToArray(form.inTheBox)));
    formData.append("warranty", form.warranty.trim());
    formData.append("delivery", form.delivery.trim());
    formData.append("isActive", String(form.isActive));

    try {
      setLoading(true);

      await api.post("/admin/create-product", formData);

      setMessage({
        type: "success",
        text: "Product added successfully.",
      });

      resetFormState();
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to add product. Please check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-page">
      <div className="add-product-heading">
        <div>
          <span className="page-eyebrow">INVENTORY MANAGEMENT</span>
          <h1>Add product</h1>
          <p>Create a product listing for your store.</p>
        </div>
      </div>

      {message.text && (
        <div className={`form-message ${message.type}`} role="alert">
          {message.text}
        </div>
      )}

      <form className="add-product-form" onSubmit={handleSubmit}>
        <section className="product-form-card">
          <div className="section-heading">
            <div>
              <h2>Basic information</h2>
              <p>Enter the essential details of your product.</p>
            </div>
            <span className="section-number">01</span>
          </div>

          <div className="form-grid">
            <div className="form-field full-width">
              <label htmlFor="name">Product name *</label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Wireless Bluetooth Headphones"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="category">Category *</label>
              <input
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="e.g. Electronics"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="brand">Brand *</label>
              <input
                id="brand"
                name="brand"
                value={form.brand}
                onChange={handleChange}
                placeholder="e.g. Samsung"
                required
              />
            </div>

            <div className="form-field full-width">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the product..."
                rows="5"
                required
              />
            </div>
          </div>
        </section>

        <section className="product-form-card">
          <div className="section-heading">
            <div>
              <h2>Product image</h2>
              <p>Upload the main image. It will be stored in Cloudinary.</p>
            </div>
            <span className="section-number">02</span>
          </div>

          <div className="image-upload-area">
            <input
              id="product-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              hidden
            />

            {preview ? (
              <div className="image-preview">
                <img src={preview} alt="Product preview" />
                <div className="image-preview-info">
                  <strong>{image?.name}</strong>
                  <span>
                    {image && (image.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                  <button
                    type="button"
                    className="remove-image"
                    onClick={() => {
                      setImage(null);
                      const fileInput = document.getElementById("product-image");
                      if (fileInput) fileInput.value = "";
                    }}
                  >
                    Remove image
                  </button>
                </div>
              </div>
            ) : (
              <label className="image-upload-label" htmlFor="product-image">
                <span className="upload-icon">↑</span>
                <strong>Click to upload product image</strong>
                <span>JPG, PNG or WEBP · Maximum 5 MB</span>
                <span className="upload-browse">Choose image</span>
              </label>
            )}
          </div>
        </section>

        <section className="product-form-card">
          <div className="section-heading">
            <div>
              <h2>Pricing and inventory</h2>
              <p>Set the selling price and available stock.</p>
            </div>
            <span className="section-number">03</span>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="price">Selling price (₹) *</label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="0.00"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="originalPrice">Original price (₹)</label>
              <input
                id="originalPrice"
                name="originalPrice"
                type="number"
                min="0"
                step="0.01"
                value={form.originalPrice}
                onChange={handleChange}
                placeholder="Optional"
              />
            </div>

            <div className="form-field">
              <label htmlFor="discount">Discount (%)</label>
              <input
                id="discount"
                name="discount"
                type="number"
                min="0"
                max="100"
                value={form.discount}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="stock">Available stock *</label>
              <input
                id="stock"
                name="stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={handleChange}
                placeholder="e.g. 50"
                required
              />
            </div>

            <div className="form-field checkbox-field full-width">
              <label>
                <input
                  type="checkbox"
                  name="onOffer"
                  checked={form.onOffer}
                  onChange={handleChange}
                />
                Mark this product as an offer
              </label>
            </div>
          </div>
        </section>

        <section className="product-form-card">
          <div className="section-heading">
            <div>
              <h2>Additional details</h2>
              <p>Add specifications, gallery media, and customer info.</p>
            </div>
            <span className="section-number">04</span>
          </div>

          <div className="form-grid">
            <div className="form-field full-width">
              <label htmlFor="specifications">Specifications (JSON)</label>
              <textarea
                id="specifications"
                name="specifications"
                value={form.specifications}
                onChange={handleChange}
                rows="4"
                placeholder={'{"Color":"Black","Weight":"1 kg"}'}
              />
              <small>Enter a valid JSON object with key-value pairs.</small>
            </div>

            <div className="form-field">
              <label htmlFor="features">Features</label>
              <textarea
                id="features"
                name="features"
                value={form.features}
                onChange={handleChange}
                rows="4"
                placeholder={"One feature per line"}
              />
            </div>

            <div className="form-field">
              <label htmlFor="highlights">Highlights</label>
              <textarea
                id="highlights"
                name="highlights"
                value={form.highlights}
                onChange={handleChange}
                rows="4"
                placeholder={"One highlight per line"}
              />
            </div>

            <div className="form-field">
              <label htmlFor="warranty">Warranty</label>
              <input
                id="warranty"
                name="warranty"
                value={form.warranty}
                onChange={handleChange}
                placeholder="e.g. 1 year manufacturer warranty"
              />
            </div>

            <div className="form-field">
              <label htmlFor="delivery">Delivery information</label>
              <input
                id="delivery"
                name="delivery"
                value={form.delivery}
                onChange={handleChange}
                placeholder="e.g. Delivered within 3–5 days"
              />
            </div>

            <div className="form-field full-width">
              <label htmlFor="inTheBox">What's in the box</label>
              <textarea
                id="inTheBox"
                name="inTheBox"
                value={form.inTheBox}
                onChange={handleChange}
                rows="3"
                placeholder={"One item per line"}
              />
            </div>

            <div className="form-field full-width">
              <label htmlFor="gallery-images-input">
                Gallery images (upload up to {MAX_GALLERY_FILES})
              </label>
              <input
                id="gallery-images-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleGalleryFilesChange}
              />
              <small>
                Selected files are uploaded to Cloudinary when you submit.
              </small>

              {galleryPreviews.length > 0 && (
                <div className="gallery-preview-grid">
                  {galleryPreviews.map((src, index) => (
                    <div key={src} className="gallery-preview-item">
                      <img
                        src={src}
                        alt={`Gallery preview ${index + 1}`}
                      />
                      <button
                        type="button"
                        className="remove-image"
                        onClick={() => removeGalleryFile(index)}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="form-field full-width">
              <label htmlFor="galleryImageUrls">
                Additional gallery image URLs (optional)
              </label>
              <textarea
                id="galleryImageUrls"
                name="galleryImageUrls"
                value={form.galleryImageUrls}
                onChange={handleChange}
                rows="3"
                placeholder={"Paste external image URLs, one per line"}
              />
              <small>
                Optional external http(s) URLs combined with uploaded gallery
                images on the backend.
              </small>
            </div>
          </div>
        </section>

        <section className="product-form-card publish-card">
          <div className="publish-info">
            <div>
              <h2>Product visibility</h2>
              <p>Choose whether this product should be visible in your store.</p>
            </div>
            <label className="toggle-label">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
              />
              <span>{form.isActive ? "Active" : "Hidden"}</span>
            </label>
          </div>
        </section>

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={resetFormState}
            disabled={loading}
          >
            Reset form
          </button>

          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? "Adding product..." : "Add product"}
          </button>
        </div>
      </form>
    </div>
  );
}