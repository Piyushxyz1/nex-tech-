
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Headphones,
  Cable,
  Monitor,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import "./accessories.css";
import ProductCard from "../../../components/productCard/ProductCard";
import useProducts from "../../../hooks/useProducts";

export default function AccessoriesPage() {

  const {products} = useProducts()
  const accessories = products.filter(
    (product) => product.category === "Accessories"
  );

  return (
    <main className="accessories-page">

      {/* HERO */}
      <section className="accessories-hero">
        <div className="accessories-hero-content">
          <span className="accessories-eyebrow">
            <Sparkles />
            NEXORA ACCESSORIES COLLECTION
          </span>

          <h1>
            The Details
            <br />
            Define Your <span>Setup.</span>
          </h1>

          <p>
            The right accessories make every interaction better. Discover
            thoughtfully selected essentials designed to improve your
            productivity, elevate your workspace, and bring your technology
            together seamlessly.
          </p>

          <div className="accessories-hero-actions">
            <a href="#accessory-products" className="accessories-primary-btn">
              Explore Collection <ArrowRight />
            </a>

            <span className="accessories-hero-note">
              Designed for everyday performance
            </span>
          </div>

          <div className="accessories-hero-stats">
            <div>
              <strong>{accessories.length}+</strong>
              <span>Accessories</span>
            </div>

            <div>
              <strong>Premium</strong>
              <span>Selected Quality</span>
            </div>

            <div>
              <strong>Everyday</strong>
              <span>Functionality</span>
            </div>
          </div>
        </div>

        <div className="accessories-hero-caption">
          <span>01 / ACCESSORIES</span>
          <span>Upgrade every detail</span>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="accessories-intro">
        <div className="accessories-intro-heading">
          <span className="accessories-section-label">
            MORE THAN JUST ADD-ONS
          </span>

          <h2>
            Small upgrades.
            <br />
            <span>Big difference.</span>
          </h2>
        </div>

        <div className="accessories-intro-copy">
          <p>
            A great setup is built around more than just your primary device.
            From comfortable audio to reliable connectivity, every accessory
            plays a role in creating a smoother digital experience.
          </p>

          <p>
            Explore practical, modern essentials that complement your
            technology and help you get more out of the devices you already
            own.
          </p>
        </div>
      </section>

      {/* VISUAL COLLECTION */}
      <section className="accessories-visual-section">
        <div className="accessories-visual-header">
          <span className="accessories-section-label">
            EXPLORE THE ESSENTIALS
          </span>

          <h2>
            Built around the way
            <br />
            <span>you work and play.</span>
          </h2>
        </div>

        <div className="accessories-visual-grid">

          <article className="accessories-visual-card accessories-visual-audio">
            <div className="accessories-visual-card-content">
              <Headphones />

              <span>01 / AUDIO</span>

              <h3>Hear Every Detail.</h3>

              <p>
                Bring clarity, comfort, and an immersive listening experience
                to your everyday routine.
              </p>
            </div>
          </article>

          <article className="accessories-visual-card accessories-visual-connectivity">
            <div className="accessories-visual-card-content">
              <Cable />

              <span>02 / CONNECTIVITY</span>

              <h3>Stay Connected.</h3>

              <p>
                Reliable connections and practical essentials that keep your
                devices working together.
              </p>
            </div>
          </article>

          <article className="accessories-visual-card accessories-visual-workspace">
            <div className="accessories-visual-card-content">
              <Monitor />

              <span>03 / WORKSPACE</span>

              <h3>Perfect Your Space.</h3>

              <p>
                Add useful details to your desk and create an environment
                designed around productivity.
              </p>
            </div>
          </article>

        </div>
      </section>

      {/* FEATURES */}
      <section className="accessories-features">
        <div className="accessories-features-heading">
          <span className="accessories-section-label">
            THE NEXORA STANDARD
          </span>

          <h2>
            Accessories that
            <br />
            <span>make sense.</span>
          </h2>

          <p>
            We believe useful technology should feel intuitive, look refined,
            and deliver dependable performance.
          </p>
        </div>

        <div className="accessories-feature-grid">

          <div className="accessories-feature-card">
            <div className="accessories-feature-icon">
              <Zap />
            </div>

            <h3>Everyday Performance</h3>

            <p>
              Practical accessories selected to support your daily tasks,
              entertainment, and digital workflow.
            </p>
          </div>

          <div className="accessories-feature-card">
            <div className="accessories-feature-icon">
              <ShieldCheck />
            </div>

            <h3>Quality You Can Trust</h3>

            <p>
              A focus on dependable functionality, thoughtful design, and
              products made to fit into your routine.
            </p>
          </div>

          <div className="accessories-feature-card">
            <div className="accessories-feature-icon">
              <Monitor />
            </div>

            <h3>Designed to Complement</h3>

            <p>
              Essentials that work alongside your existing devices without
              compromising your setup's style.
            </p>
          </div>

          <div className="accessories-feature-card">
            <div className="accessories-feature-icon">
              <Sparkles />
            </div>

            <h3>Clean and Modern</h3>

            <p>
              Modern designs that bring a more organised and refined feel to
              your personal workspace.
            </p>
          </div>

        </div>
      </section>

      {/* PRODUCTS */}
      <section
        className="accessories-products"
        id="accessory-products"
      >
        <div className="accessories-products-header">
          <div>
            <span className="accessories-section-label">
              THE COLLECTION
            </span>

            <h2>
              Find your <span>essentials.</span>
            </h2>

            <p>
              Explore our collection of accessories selected to complement
              your devices and improve your everyday experience.
            </p>
          </div>

          <div className="accessories-product-count">
            <strong>{accessories.length.toString().padStart(2, "0")}</strong>
            <span>Products available</span>
          </div>
        </div>

        {accessories.length > 0 ? (
          <div className="product-grid">
            {accessories.map((product) => (
              <ProductCard
                key={product._id || product.id}
                product={product}
              />
            ))}
          </div>
        ) : (
          <div className="accessories-empty-state">
            <h3>New essentials are on the way.</h3>

            <p>
              We're working on bringing more accessories to the collection.
              Check back soon.
            </p>
          </div>
        )}
      </section>

      {/* WHY ACCESSORIES */}
      <section className="accessories-why-section">
        <div className="accessories-why-image">
          <div className="accessories-why-image-caption">
            <span>THE PERFECT SETUP</span>
            <span>Thoughtful details. Better experiences.</span>
          </div>
        </div>

        <div className="accessories-why-content">
          <span className="accessories-section-label">
            COMPLETE YOUR EXPERIENCE
          </span>

          <h2>
            Your setup deserves
            <br />
            <span>the finishing touch.</span>
          </h2>

          <p>
            Whether you're building a productive workspace, improving your
            entertainment setup, or simply replacing an everyday essential,
            the right accessory can make all the difference.
          </p>

          <div className="accessories-why-points">
            <div>
              <CheckCircle2 />
              <span>Useful everyday technology</span>
            </div>

            <div>
              <CheckCircle2 />
              <span>Modern designs and practical features</span>
            </div>

            <div>
              <CheckCircle2 />
              <span>Essentials for work, entertainment, and more</span>
            </div>
          </div>

          <a href="#accessory-products" className="accessories-text-link">
            Discover Accessories <ArrowUpRight />
          </a>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="accessories-bottom-cta">
        <span className="accessories-section-label">
          MAKE YOUR SETUP YOURS
        </span>

        <h2>
          Better accessories.
          <br />
          <span>Better everyday.</span>
        </h2>

        <p>
          Discover the little things that bring your entire technology
          experience together.
        </p>

        <a href="#accessory-products" className="accessories-primary-btn">
          Shop Accessories <ArrowRight />
        </a>
      </section>

    </main>
  );
}
