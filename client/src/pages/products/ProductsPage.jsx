
import { useState } from "react";
import useProducts from "../../hooks/useProducts";
import {
  ArrowRight,
  Zap,
} from "lucide-react";
import "./productPage.css";
import ProductCard from "../../components/productCard/ProductCard";

const ProductPage = () => {
  const { products = [], loading, error } = useProducts();

  const [selectedCategory, setSelectedCategory] = useState("All Products");

  const categories = [
    "All Products",
    ...new Set(products.map((product) => product.category)),
  ];

  const filteredProducts =
    selectedCategory === "All Products"
      ? products
      : products.filter(
          (product) => product.category === selectedCategory
        );

  return (
    <section className="product-page" id="products">

      <div className="product-page-header">
        <div>
          <span className="product-eyebrow">
            NEXORA COLLECTION
          </span>

          <h1>
            Explore Our
            <span> Technology</span>
          </h1>

          <p>
            Discover high-performance laptops, desktops, monitors,
            audio devices and accessories designed for modern
            computing.
          </p>
        </div>

        <div className="product-count">
          <strong>{loading ? "..." : filteredProducts.length}</strong>
          <span>Products</span>
        </div>
      </div>

      {!loading && !error && (
        <div className="product-categories">
          {categories.map((category) => (
            <button
              type="button"
              key={category}
              className={
                selectedCategory === category
                  ? "category-active"
                  : ""
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="products-loading">
          <div className="products-spinner"></div>
          <p>Loading products...</p>
        </div>
      )}

      {!loading && error && (
        <div className="no-products">
          <h3>Unable to load products</h3>
          <p>Please try again later.</p>
        </div>
      )}

      {!loading && !error && filteredProducts.length > 0 && (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
            />
          ))}
        </div>
      )}

      {!loading && !error && filteredProducts.length === 0 && (
        <div className="no-products">
          <h3>No products found</h3>
          <p>
            There are currently no products in this category.
          </p>
        </div>
      )}

      <div className="products-bottom">
        <div>
          <span className="products-bottom-icon">
            <Zap size={18} />
          </span>

          <div>
            <h3>Built for what's next.</h3>

            <p>
              Performance, innovation and reliability
              in one ecosystem.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            document
              .getElementById("products")
              ?.scrollIntoView({
                behavior: "smooth",
              })
          }
        >
          Explore Collection
          <ArrowRight size={17} />
        </button>
      </div>

    </section>
  );
};

export default ProductPage;
