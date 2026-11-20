
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Settings,
  LogOut,
  Search,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function AdminProducts() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/products");

      const productList = Array.isArray(data)
        ? data
        : data.products || data.data || [];

      if (!Array.isArray(productList)) {
        throw new Error("Invalid products response from server.");
      }

      setProducts(productList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((p) => p.category).filter(Boolean))],
    [products]
  );

  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase();

    const matchesSearch = [
      product.name,
      product.brand,
      product.category,
    ].some((value) => value?.toLowerCase().includes(searchText));

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product._id);
      await api.delete(`/products/${product._id}`);

      setProducts((current) =>
        current.filter((item) => item._id !== product._id)
      );
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/login");
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price || 0);

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-logo">NEXORA<span>.</span></div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="sidebar-nav">
          <Link className="sidebar-link" to="/dashboard">
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link className="sidebar-link active" to="/products">
            <Package size={19} />
            Products
          </Link>

          <Link className="sidebar-link" to="/orders">
            <ShoppingBag size={19} />
            Orders
          </Link>

          <Link className="sidebar-link" to="/customers">
            <Users size={19} />
            Customers
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <Link className="sidebar-link" to="/settings">
            <Settings size={19} />
            Settings
          </Link>

          <button className="sidebar-link logout-button" onClick={handleLogout}>
            <LogOut size={19} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>Products</h1>
            <p>Manage your Nexora product catalogue.</p>
          </div>

          <div className="header-actions">
            <button
              className="icon-button"
              onClick={fetchProducts}
              aria-label="Refresh products"
              title="Refresh products"
            >
              <RefreshCw size={18} />
            </button>
            <div className="admin-avatar">A</div>
          </div>
        </header>

        <section className="dashboard-content">
          <div className="products-heading">
            <div>
              <h2>All Products</h2>
              <p>{products.length} products in your catalogue</p>
            </div>

            <button
              className="add-product-button"
              onClick={() => navigate("/add-products")}
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>

          <div className="products-toolbar">
            <div className="products-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search products, brands..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Categories" : item}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="products-message">Loading products...</div>
          ) : error ? (
            <div className="products-message products-error">
              {error}
              <button onClick={fetchProducts}>Try again</button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="products-message">
              No products found.
            </div>
          ) : (
            <div className="products-table-wrapper">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <div className="product-info">
                          <img
                            src={product.image || "/images/placeholder.png"}
                            alt={product.name}
                          />
                          <div>
                            <strong>{product.name}</strong>
                            <span>{product.brand}</span>
                          </div>
                        </div>
                      </td>

                      <td>{product.category}</td>
                      <td className="product-price">
                        {formatPrice(product.price)}
                      </td>

                      <td>
                        <span
                          className={
                            product.stock > 0
                              ? "stock-in"
                              : "stock-out"
                          }
                        >
                          {product.stock}
                        </span>
                      </td>

                      <td>
                        <span
                          className={
                            product.isActive === false
                              ? "status-inactive"
                              : "status-active"
                          }
                        >
                          {product.isActive === false ? "Inactive" : "Active"}
                        </span>
                      </td>

                      <td>
                        <div className="product-actions">
                          <button
                            title="Edit product"
                            aria-label={`Edit ${product.name}`}
                            onClick={() =>
                              navigate(`/products/edit/${product._id}`)
                            }
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="delete-action"
                            title="Delete product"
                            aria-label={`Delete ${product.name}`}
                            disabled={deletingId === product._id}
                            onClick={() => handleDelete(product)}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}