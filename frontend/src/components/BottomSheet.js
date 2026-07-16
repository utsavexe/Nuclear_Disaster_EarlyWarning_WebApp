// BottomSheet.js
// ─────────────────────────────────────────────────────────────────
// iOS Maps-inspired floating panel.
// - Mobile: bottom sheet with drag handle, three snap states
//   (collapsed/half/full).
// - Desktop: floating sidebar pinned left.
// Uses Framer Motion for smooth spring-physics drag.
// ─────────────────────────────────────────────────────────────────

import React, { useRef, useState, useEffect } from "react";
import { motion, useMotionValue, useTransform, animate, useDragControls } from "framer-motion";

// Snap positions (offset from bottom, 0 = fully open)
const SNAP_COLLAPSED = 400; // Only header visible
const SNAP_HALF = 200;      // Form visible
const SNAP_FULL = 0;        // Everything visible

export default function BottomSheet({ children, title, subtitle }) {
  const sheetRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const dragControls = useDragControls();

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const handleMediaQueryChange = (e) => {
      setIsMobile(e.matches);
    };
    setIsMobile(mediaQuery.matches);
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleMediaQueryChange);
      return () => mediaQuery.removeEventListener("change", handleMediaQueryChange);
    } else {
      mediaQuery.addListener(handleMediaQueryChange);
      return () => mediaQuery.removeListener(handleMediaQueryChange);
    }
  }, []);

  const y = useMotionValue(SNAP_HALF);
  const opacity = useTransform(y, [SNAP_FULL, SNAP_COLLAPSED], [1, 0.85]);

  // Reset y to 0 on desktop and to SNAP_HALF on mobile switch
  useEffect(() => {
    if (!isMobile) {
      y.set(0);
    } else {
      y.set(SNAP_HALF);
    }
  }, [isMobile, y]);

  const handleDragEnd = (_, info) => {
    if (!isMobile) return;
    const velocity = info.velocity.y;
    const current = y.get();

    let snapTo;
    if (velocity > 300) {
      // Swiping down
      snapTo = current < SNAP_HALF ? SNAP_HALF : SNAP_COLLAPSED;
    } else if (velocity < -300) {
      // Swiping up
      snapTo = current > SNAP_HALF ? SNAP_HALF : SNAP_FULL;
    } else {
      // Settle to nearest snap point
      const dists = [
        { pos: SNAP_FULL, d: Math.abs(current - SNAP_FULL) },
        { pos: SNAP_HALF, d: Math.abs(current - SNAP_HALF) },
        { pos: SNAP_COLLAPSED, d: Math.abs(current - SNAP_COLLAPSED) },
      ];
      dists.sort((a, b) => a.d - b.d);
      snapTo = dists[0].pos;
    }

    animate(y, snapTo, {
      type: "spring",
      stiffness: 400,
      damping: 35,
    });
  };

  return (
    <motion.div
      ref={sheetRef}
      className="bottom-sheet"
      style={{
        y: isMobile ? y : 0,
        opacity: isMobile ? opacity : 1,
      }}
      drag={isMobile ? "y" : false}
      dragControls={dragControls}
      dragListener={false}
      dragConstraints={isMobile ? { top: SNAP_FULL, bottom: SNAP_COLLAPSED } : undefined}
      dragElastic={0.1}
      onDragEnd={handleDragEnd}
      initial={isMobile ? { y: SNAP_HALF } : { y: 0 }}
    >
      {/* Drag handle */}
      <div
        className="sheet-handle"
        onPointerDown={(e) => {
          if (isMobile) dragControls.start(e);
        }}
      >
        <div className="sheet-handle-bar" />
      </div>

      {/* Header */}
      <div className="sheet-header">
        <h2>
          <span>☢</span> {title || "Nuclear Simulation"}
        </h2>
        {subtitle && (
          <p className="text-secondary text-sm" style={{ marginTop: 4 }}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Content */}
      {children}
    </motion.div>
  );
}
