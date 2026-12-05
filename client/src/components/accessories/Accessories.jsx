
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

import laptop1 from "../../assets/images/home/laptop-1.avif";
import laptop2 from "../../assets/images/home/laptop-2.avif";
import laptop3 from "../../assets/images/home/laptop-3.avif";

const accessories = [
  {
    image: laptop1,
    title: "Alienware m16 R2 Gaming Laptop",
    price: "₹1,49,999/-*",
    note: "INCL. ALL TAXES",
  },
  {
    image: laptop2,
    title: "nexora G16 Gaming Laptop",
    price: "₹1,29,999/-*",
    note: "INCL. ALL TAXES",
  },
  {
    image: laptop3,
    title: "nexora G15 Gaming Laptop",
    price: "₹99,999/-*",
    note: "INCL. ALL TAXES",
  },
];

const Accessories = () => {
  const [accessoryIndex, setAccessoryIndex] = useState(0);
  const [accessoryStep, setAccessoryStep] = useState(0);

  const accessoryTrackRef = useRef(null);

  // Calculate the actual distance between two slides.
  const updateAccessoryStep = () => {
    const track = accessoryTrackRef.current;

    if (!track) return;

    const slides = track.querySelectorAll(".accessory-slide");

    if (slides.length < 2) return;

    const firstSlide = slides[0].getBoundingClientRect();
    const secondSlide = slides[1].getBoundingClientRect();

    const step = secondSlide.left - firstSlide.left;

    if (step > 0) {
      setAccessoryStep(step);
    }
  };

  // Update slide distance when the component mounts or window resizes.
  useEffect(() => {
    updateAccessoryStep();

    window.addEventListener("resize", updateAccessoryStep);

    return () => {
      window.removeEventListener("resize", updateAccessoryStep);
    };
  }, []);

  // Move to the next slide.
  const nextAccessory = () => {
    setAccessoryIndex((prev) =>
      Math.min(prev + 1, accessories.length - 1)
    );
  };

  // Move to the previous slide.
  const previousAccessory = () => {
    setAccessoryIndex((prev) =>
      Math.max(prev - 1, 0)
    );
  };

  // Navigate directly to a selected slide.
  const goToAccessory = (index) => {
    setAccessoryIndex(
      Math.max(0, Math.min(index, accessories.length - 1))
    );
  };

  return (
    <section
      className="accessories-section"
      id="accessories"
    >
      <div className="accessories-glow" />

      <div className="accessories-header">
        <div>
          <span className="small-heading">
            ACCESSORIES
          </span>

          <h2>
            Complete your
            <span> setup.</span>
          </h2>

          <p>
            Premium peripherals to elevate
            your productivity and entertainment.
          </p>
        </div>
      </div>

      <div className="accessories-carousel-wrapper">
        <div className="accessories-carousel">

          <motion.div
            className="accessories-track"
            ref={accessoryTrackRef}
            animate={{
              x: -(accessoryIndex * accessoryStep),
            }}
            transition={{
              duration: 0.8,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {accessories.map((item, index) => (
              <article
                className="accessory-slide"
                key={item.title}
              >
                <div className="accessory-image">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                    draggable="false"
                  />
                </div>

                <div className="accessory-info">
                  <h3>{item.title}</h3>

                  <div className="accessory-pricing">
                    <strong>{item.price}</strong>

                    {item.note && (
                      <span className="accessory-price-note">
                        {item.note}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </motion.div>

        </div>

        <button
          type="button"
          className="custom-slider-btn"
          onClick={previousAccessory}
          disabled={accessoryIndex === 0}
          aria-label="Previous accessory"
        />

        <button
          type="button"
          className="custom-slider-btn"
          onClick={nextAccessory}
          disabled={accessoryIndex === accessories.length - 1}
          aria-label="Next accessory"
        />
      </div>

      <div className="accessory-dots">
        {accessories.map((_, index) => (
          <button
            type="button"
            key={index}
            className={`accessory-dot ${
              accessoryIndex === index ? "active" : ""
            }`}
            onClick={() => goToAccessory(index)}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={accessoryIndex === index ? "true" : undefined}
          />
        ))}
      </div>
    </section>
  );
};

export default Accessories;
