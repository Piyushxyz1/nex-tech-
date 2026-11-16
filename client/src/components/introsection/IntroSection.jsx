import { motion } from "framer-motion";

const IntroSection = () => {
  return (
    <section className="intro-section">
      {/* Background Image */}
      <div className="intro-background" />

      {/* Dark Overlays */}
      <div className="intro-overlay" />
      <div className="intro-overlay-bottom" />

      {/* Content */}
      <div
        className="intro-content"
      >
        <span className="small-heading">nexora TECHNOLOGIES</span>

        <h2>
          Technology that
          <span> moves you forward.</span>
        </h2>

        <p>
          From everyday productivity to extraordinary performance, discover
          technology designed around the way you live, work and create.
        </p>
      </div>
    </section>
  );
};

export default IntroSection;
