"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * React Bits - AnimatedList (JS-TW Variant adapted for LabaUMKM Transaction & Bill Cards)
 * Sumber katalog: reactbits.dev/components/animated-list
 */
export default function AnimatedList({
  items = [],
  renderItem,
  keyExtractor,
  className = "space-y-3",
  emptyState = null,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (!items || items.length === 0) {
    return emptyState;
  }

  return (
    <div className={className}>
      {items.map((item, index) => {
        const key = keyExtractor ? keyExtractor(item, index) : item.id || index;
        if (prefersReducedMotion) {
          return <div key={key}>{renderItem(item, index)}</div>;
        }
        return (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.24,
              delay: Math.min(index * 0.035, 0.25),
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {renderItem(item, index)}
          </motion.div>
        );
      })}
    </div>
  );
}
