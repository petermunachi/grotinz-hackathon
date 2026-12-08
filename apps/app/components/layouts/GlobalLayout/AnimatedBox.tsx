import { useEffect, useState } from "react";
import { Trans } from "@lingui/react/macro";
import { motion, useAnimation } from "framer-motion";

function AnimatedBox() {
  const colors = [
    "#4A90E2",
    "#FF6F61",
    "#6B5B95",
    "#88B04B",
    "#955251",
    "#F39C12",
    "#2C3E50",
    "#E67E22",
  ];

  const controls = useAnimation();
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let colorIndex = 0;
    let shouldStop = false;

    async function animate() {
      while (!shouldStop) {
        // Start shaking with current color
        await controls.start({
          x: [0, 30, -30, 30, -30, 0, 0, 0, 0, 0, 0],
          backgroundColor: colors[colorIndex],
          transition: { duration: 2, ease: "easeInOut" },
        });
        // Pause with the same color
        await controls.start({
          x: 0,
          backgroundColor: colors[colorIndex],
          transition: { duration: 3 },
        });
        // Next color for the next cycle
        colorIndex = (colorIndex + 1) % colors.length;
        if (isPaused) {
          shouldStop = true;
          break;
        }
      }
    }

    if (!isPaused) {
      animate();
    } else {
      controls.stop();
      controls.set({ x: 0 }); // reset position when paused
    }

    return () => {
      shouldStop = true; // cleanup on unmount
    };
  }, [controls, isPaused, colors]);

  return (
    <a href="#" target="_blank" rel="noreferrer">
      <motion.div
        style={{
          padding: "5px 10px",
          borderRadius: "8px",
          display: "inline-block",
          color: "white",
          fontWeight: "bold",
          textAlign: "center",
          userSelect: "none",
          cursor: "pointer",
        }}
        animate={controls}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
      <Trans>
        Start Creating Markets Now
      </Trans>
      </motion.div>
    </a>
  );
}

export default AnimatedBox;
