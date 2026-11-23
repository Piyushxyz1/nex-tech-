import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import {
  CreditCard,
  ShoppingBag,
  Lock,
  MapPin,
} from "lucide-react";

import { API_URL } from "../../config/api";
import { setCart } from "../../redux/cartSlice";

import "./checkout.css";

const CheckoutPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { token, user } = useSelector((state) => state.auth || {});
  const cartItems = useSelector((state) => state.cart.items || []);

  const [loading, setLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(true);

  // ========================================
  // USER & DELIVERY ADDRESS STATE
  // ========================================
  const [shippingDetails, setShippingDetails] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    addressLine1: "",
    city: "",
    state: "",
    postalCode: "",
  });

  useEffect(() => {
    if (user) {
      setShippingDetails((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
      }));
    }
  }, [user]);

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setShippingDetails((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateShippingDetails = () => {
    if (!shippingDetails.fullName.trim()) {
      return "Please enter full name";
    }
    if (!/^[6-9]\d{9}$/.test(shippingDetails.phone.trim())) {
      return "Please enter a valid 10-digit mobile number";
    }
    if (!shippingDetails.addressLine1.trim()) {
      return "Please enter street / house address";
    }
    if (!shippingDetails.city.trim()) {
      return "Please enter city";
    }
    if (!shippingDetails.state.trim()) {
      return "Please enter state";
    }
    if (!/^\d{6}$/.test(shippingDetails.postalCode.trim())) {
      return "Please enter a valid 6-digit PIN code";
    }
    return null;
  };

  // ========================================
  // FETCH CART
  // ========================================
  useEffect(() => {
    if (!token) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    const fetchCart = async () => {
      try {
        setCartLoading(true);

        const response = await axios.get(`${API_URL}/api/cart`, {
          headers: {
            token: token,
          },
        });

        if (response.data.success) {
          dispatch(setCart(response.data.cart || []));
        }
      } catch (error) {
        console.error("Fetch Cart Error:", error);

        toast.error(
          error.response?.data?.message || "Unable to fetch cart"
        );
      } finally {
        setCartLoading(false);
      }
    };

    fetchCart();
  }, [token, navigate, dispatch]);

  // ========================================
  // TOTAL
  // ========================================
  const totalAmount = cartItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  // ========================================
  // PAYMENT
  // ========================================
  const handlePayment = async () => {
    if (!cartItems.length) {
      toast.error("Your cart is empty");
      return;
    }

    const validationError = validateShippingDetails();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    const cleanedShippingDetails = {
      fullName: shippingDetails.fullName.trim(),
      email: shippingDetails.email.trim(),
      phone: shippingDetails.phone.trim(),
      addressLine1: shippingDetails.addressLine1.trim(),
      city: shippingDetails.city.trim(),
      state: shippingDetails.state.trim(),
      postalCode: shippingDetails.postalCode.trim(),
    };

    try {
      setLoading(true);

      // ========================================
      // CREATE RAZORPAY ORDER WITH SHIPPING DETAILS
      // ========================================
      const response = await axios.post(
        `${API_URL}/api/payment/create-order`,
        {
          shippingDetails: cleanedShippingDetails,
        },
        {
          headers: {
            token: token,
          },
        }
      );

      if (!response.data.success) {
        toast.error(
          response.data.message || "Unable to create payment order"
        );

        setLoading(false);
        return;
      }

      const {
        orderId,
        razorpayOrderId,
        amount,
        currency,
        key,
      } = response.data;

      // ========================================
      // RAZORPAY OPTIONS
      // ========================================
      const options = {
        key: key || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: amount,
        currency: currency,
        name: "NEXORA TECHNOLOGIES",
        description: "Nexora Technologies Order",
        order_id: razorpayOrderId,
        prefill: {
          name: cleanedShippingDetails.fullName,
          email: cleanedShippingDetails.email,
          contact: cleanedShippingDetails.phone,
        },
        handler: async function (paymentResponse) {
          try {
            setLoading(true);

            // ========================================
            // VERIFY PAYMENT
            // ========================================
            const verifyResponse = await axios.post(
              `${API_URL}/api/payment/verify-payment`,
              {
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                orderId: orderId,
              },
              {
                headers: {
                  token: token,
                },
              }
            );

            if (verifyResponse.data.success) {
              toast.success("Payment successful!");
              dispatch(setCart([]));
              navigate("/order-success");
            } else {
              toast.error(
                verifyResponse.data.message || "Payment verification failed"
              );
            }
          } catch (error) {
            console.error("Payment Verification Error:", error);

            toast.error(
              error.response?.data?.message || "Payment verification failed"
            );
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
        theme: {
          color: "#2563eb",
        },
      };

      // ========================================
      // OPEN RAZORPAY
      // ========================================
      if (!window.Razorpay) {
        toast.error("Razorpay SDK is not loaded");
        setLoading(false);
        return;
      }

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        console.error("Payment Failed:", response.error);
        toast.error("Payment failed");
        setLoading(false);
      });

      razorpay.open();
    } catch (error) {
      console.error("Create Payment Error:", error);

      toast.error(
        error.response?.data?.message || "Something went wrong"
      );

      setLoading(false);
    }
  };

  // ========================================
  // AUTH
  // ========================================
  if (!token) {
    return null;
  }

  // ========================================
  // CART LOADING
  // ========================================
  if (cartLoading) {
    return (
      <div className="checkout-page">
        <div className="checkout-container">
          <div className="checkout-empty">
            <h2>Loading cart...</h2>
          </div>
        </div>
      </div>
    );
  }

  // ========================================
  // EMPTY CART
  // ========================================
  if (!cartItems.length) {
    return (
      <div className="checkout-page">
        <div className="checkout-container">
          <div className="checkout-empty">
            <ShoppingBag size={50} />
            <h2>Your cart is empty</h2>
            <p>
              Add some products to your cart before proceeding to checkout.
            </p>
            <button className="pay-button" onClick={() => navigate("/")}>
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ========================================
  // PAGE
  // ========================================
  return (
    <div className="checkout-page">
      <div className="checkout-container">
        {/* HEADER */}
        <div className="checkout-header">
          <div>
            <h1>Checkout</h1>
            <p>Complete your purchase securely</p>
          </div>

          <Lock size={22} />
        </div>

        {/* CONTENT */}
        <div className="checkout-content">
          {/* LEFT COLUMN: ADDRESS + ORDER SUMMARY */}
          <div className="checkout-left">
            <div className="address-section">
              <div className="section-title">
                <MapPin size={20} />
                <h2>Delivery &amp; Contact Details</h2>
              </div>

              <div className="address-form">
                <div className="form-group">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    type="text"
                    name="fullName"
                    placeholder="Enter full name"
                    value={shippingDetails.fullName}
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    placeholder="10-digit mobile number"
                    value={shippingDetails.phone}
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email (optional)</label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={shippingDetails.email}
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="addressLine1">Street / House Address</label>
                  <input
                    id="addressLine1"
                    type="text"
                    name="addressLine1"
                    placeholder="House no., building, street, locality"
                    value={shippingDetails.addressLine1}
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="city">City</label>
                  <input
                    id="city"
                    type="text"
                    name="city"
                    placeholder="City"
                    value={shippingDetails.city}
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="state">State</label>
                  <input
                    id="state"
                    type="text"
                    name="state"
                    placeholder="State"
                    value={shippingDetails.state}
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="postalCode">PIN Code</label>
                  <input
                    id="postalCode"
                    type="text"
                    name="postalCode"
                    placeholder="6-digit PIN code"
                    value={shippingDetails.postalCode}
                    onChange={handleAddressChange}
                  />
                </div>
              </div>
            </div>

            {/* ORDER SUMMARY */}
            <div className="order-summary">
              <div className="section-title">
                <ShoppingBag size={20} />
                <h2>Order Summary</h2>
              </div>

              <div className="checkout-items">
                {cartItems.map((item) => (
                  <div className="checkout-item" key={item.productId}>
                    <div className="item-info">
                      <h3>{item.name}</h3>
                      <p>Quantity: {item.quantity || 1}</p>
                    </div>

                    <div className="item-price">
                      ₹
                      {(
                        Number(item.price || 0) * Number(item.quantity || 1)
                      ).toLocaleString("en-IN")}
                    </div>
                  </div>
                ))}
              </div>

              {/* PRICE */}
              <div className="price-details">
                <div>
                  <span>Subtotal</span>
                  <span>₹{totalAmount.toLocaleString("en-IN")}</span>
                </div>

                <div>
                  <span>Shipping</span>
                  <span className="free">FREE</span>
                </div>

                <div className="total-row">
                  <span>Total</span>
                  <span>₹{totalAmount.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </div>

          {/* PAYMENT */}
          <div className="payment-section">
            <div className="section-title">
              <CreditCard size={20} />
              <h2>Payment</h2>
            </div>

            <div className="razorpay-info">
              <h3>Pay securely with Razorpay</h3>
              <p>
                Complete your payment using Razorpay&apos;s secure payment
                gateway.
              </p>
            </div>

            <button
              className="pay-button"
              onClick={handlePayment}
              disabled={loading}
            >
              {loading
                ? "Processing..."
                : `Pay ₹${totalAmount.toLocaleString("en-IN")}`}
            </button>

            <p className="secure-text">
              🔒 Secure payment powered by Razorpay
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;