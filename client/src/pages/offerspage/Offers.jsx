
import React from "react";
import {
  Zap,
  Tag,
  Percent,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RefreshCw,
  Gift,
  ArrowRight,
  Sparkles,
  Clock,
  Headphones,
  Star,
  CheckCircle2,
} from "lucide-react";

import useProducts from "../../hooks/useProducts";
import ProductCard from "../../components/productCard/ProductCard";
import "./offers.css";

const Offers = () => {
  const {products} = useProducts();

  const offerProducts = products
    .filter((product) => product.onOffer === true)
    .map((product) => ({
      ...product,
      price:
        product.price ??
        Math.round(
          product.originalPrice * (1 - product.discount / 100)
        ),
    }));

  const bestDiscount =
    offerProducts.length > 0
      ? Math.max(
          ...offerProducts.map((product) => product.discount || 0)
        )
      : 0;

  const scrollToOffers = () => {
    document.getElementById("offer-products")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <main className="offers-page">

      {/* HERO */}
      <section className="offers-hero">

        <div className="offers-hero-image" />

        <div className="offers-hero-overlay" />

        <div className="offers-hero-content">

          <span className="offers-eyebrow">
            <Sparkles size={15} />
            THE NEXORA SPECIAL SALE
          </span>

          <h1>
            Upgrade Your
            <br />
            World. <span>Pay Less.</span>
          </h1>

          <p className="offers-hero-description">
            Exceptional technology deserves exceptional prices.
            Explore exclusive deals on carefully selected products
            designed to make your everyday experience smarter,
            faster, and better.
          </p>

          <div className="offers-hero-actions">
            <button
              className="offers-primary-btn"
              onClick={scrollToOffers}
            >
              Explore Offers
              <ArrowRight size={17} />
            </button>

            <span className="offers-limited-note">
              <Clock size={15} />
              Limited-time savings
            </span>
          </div>

          <div className="offers-hero-stats">

            <div>
              <strong>{offerProducts.length}+</strong>
              <span>Featured Deals</span>
            </div>

            <div>
              <strong>{bestDiscount}%</strong>
              <span>Maximum Savings</span>
            </div>

            <div>
              <strong>100%</strong>
              <span>Shopping Convenience</span>
            </div>

          </div>

        </div>

        <div className="hero-floating-card">
          <div className="floating-card-icon">
            <Percent size={22} />
          </div>

          <div>
            <strong>Special Savings</strong>
            <span>More value on selected tech</span>
          </div>
        </div>

        <div className="hero-scroll-indicator">
          <span />
          SCROLL TO EXPLORE
        </div>

      </section>


      {/* INTRODUCTION */}
      <section className="offers-intro">

        <div className="offers-intro-left">
          <span className="section-eyebrow">
            SMARTER SHOPPING STARTS HERE
          </span>

          <h2>
            Technology you love.
            <br />
            Prices you'll <span>love more.</span>
          </h2>
        </div>

        <div className="offers-intro-right">
          <p>
            Finding the right technology should feel exciting,
            not expensive. That's why we've brought together
            selected Nexora products at special prices.
          </p>

          <p>
            Whether you're upgrading your workspace, improving
            your everyday setup, or looking for your next
            favourite tech essential, explore our latest deals
            and discover more value in every purchase.
          </p>
        </div>

      </section>


      {/* FEATURED DEAL BANNER */}
      <section className="offers-feature">

        <div className="offers-feature-image" />

        <div className="offers-feature-overlay" />

        <div className="offers-feature-content">

          <span className="section-eyebrow">
            <Zap size={14} />
            EXCLUSIVE NEXORA DEALS
          </span>

          <h2>
            Better Tech.
            <br />
            <span>Better Prices.</span>
          </h2>

          <p>
            Don't settle for less when you can get more.
            Discover selected products with special savings
            and bring home the technology you've been waiting for.
          </p>

          <button
            className="offers-text-btn"
            onClick={scrollToOffers}
          >
            Discover the deals
            <ArrowRight size={17} />
          </button>

        </div>

        <div className="feature-discount-card">
          <span>UP TO</span>
          <strong>{bestDiscount}%</strong>
          <small>OFF SELECTED PRODUCTS</small>
        </div>

      </section>


      {/* PRODUCTS */}
      <section className="offers-section" id="offer-products">

        <div className="offers-heading">

          <div>
            <span className="section-eyebrow">
              HANDPICKED FOR YOU
            </span>

            <h2>
              The <span>Best Deals.</span>
            </h2>

            <p>
              Explore our current selection of special offers.
              Quality products, attractive prices, and more
              reasons to upgrade your setup.
            </p>
          </div>

          <div className="offer-count-box">
            <strong>{offerProducts.length}</strong>
            <span>Offers Available</span>
          </div>

        </div>

        {offerProducts.length > 0 ? (

          <div className="offers-grid">

            {offerProducts.map((product) => (

              <div
                className="offer-product-wrapper"
                key={product.id}
              >

                <div className="offer-discount">
                  <Percent size={13} />
                  {product.discount}% OFF
                </div>

                <ProductCard product={product} />

              </div>

            ))}

          </div>

        ) : (

          <div className="no-offers">

            <div className="no-offers-icon">
              <Gift size={38} />
            </div>

            <span className="section-eyebrow">
              SOMETHING GOOD IS COMING
            </span>

            <h3>No offers available right now</h3>

            <p>
              We're preparing more exciting deals for you.
              Check back soon to discover new ways to save
              on your favourite technology.
            </p>

          </div>

        )}

        <div className="offers-section-footer">
          <span>
            <ShieldCheck size={16} />
            Shop with confidence at Nexora
          </span>

          <span>
            Offers are available on selected products only.
          </span>
        </div>

      </section>


      {/* WHY SHOP */}
      <section className="offers-benefits">

        <div className="benefits-heading">
          <span className="section-eyebrow">
            THE NEXORA ADVANTAGE
          </span>

          <h2>
            More than just <span>a great price.</span>
          </h2>

          <p>
            A better shopping experience comes from more than
            discounts. It's about quality, convenience, and
            confidence at every step.
          </p>
        </div>

        <div className="benefits-grid">

          <div className="benefit-card">
            <div className="benefit-icon">
              <Tag size={25} />
            </div>

            <span className="benefit-number">01</span>

            <h3>Exclusive Prices</h3>

            <p>
              Discover special pricing on selected products
              and make your next technology upgrade more
              affordable.
            </p>
          </div>

          <div className="benefit-card">
            <div className="benefit-icon">
              <Truck size={25} />
            </div>

            <span className="benefit-number">02</span>

            <h3>Convenient Shopping</h3>

            <p>
              Browse, compare, and shop your favourite
              products from the comfort of your home.
            </p>
          </div>

          <div className="benefit-card">
            <div className="benefit-icon">
              <ShieldCheck size={25} />
            </div>

            <span className="benefit-number">03</span>

            <h3>Quality You Can Trust</h3>

            <p>
              Explore carefully selected products and
              shop with confidence when upgrading your setup.
            </p>
          </div>

          <div className="benefit-card">
            <div className="benefit-icon">
              <Headphones size={25} />
            </div>

            <span className="benefit-number">04</span>

            <h3>Customer Support</h3>

            <p>
              We're here to help make your shopping
              experience easier whenever you need assistance.
            </p>
          </div>

        </div>

      </section>


      {/* SHOPPING EXPERIENCE */}
      <section className="offers-experience">

        <div className="experience-image">
          <div className="experience-image-overlay" />

          <div className="experience-image-label">
            <Sparkles size={16} />
            BUILT FOR YOUR EVERYDAY
          </div>
        </div>

        <div className="experience-content">

          <span className="section-eyebrow">
            FIND YOUR NEXT UPGRADE
          </span>

          <h2>
            Make every
            <br />
            purchase <span>count.</span>
          </h2>

          <p>
            Your setup reflects the way you work, create,
            connect, and experience the world. The right
            technology can make all the difference.
          </p>

          <p>
            Explore our special offers and find products
            that fit your needs without stretching your budget.
            Your next upgrade could be closer than you think.
          </p>

          <div className="experience-points">

            <div>
              <CheckCircle2 size={17} />
              <span>Selected products at special prices</span>
            </div>

            <div>
              <CheckCircle2 size={17} />
              <span>Easy online browsing and ordering</span>
            </div>

            <div>
              <CheckCircle2 size={17} />
              <span>More value from every upgrade</span>
            </div>

          </div>

         

        </div>

      </section>


      {/* FINAL CTA */}
      <section className="offers-cta">

        <div className="offers-cta-image" />
        <div className="offers-cta-overlay" />

        <div className="offers-cta-content">

          <span className="section-eyebrow">
            YOUR NEXT UPGRADE STARTS HERE
          </span>

          <h2>
            Great technology.
            <br />
            <span>Even better prices.</span>
          </h2>

          <p>
            The right time to upgrade is when great products
            meet great deals. Explore what's available today
            and make your next purchase count.
          </p>

         

        </div>

        <div className="cta-decoration">
          <ShoppingBag size={90} strokeWidth={1} />
        </div>

      </section>

    </main>
  );
};

export default Offers;
