"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * React Bits - BlurText (JS-TW Variant adapted for Claymorphism Light UI)
 * Sumber katalog: reactbits.dev/text-animations/blur-text
 */
export default function BlurText({
  text = "",
  delay = 45,
  className = "",
  animateBy = "words",
  direction = "top",
  as: Tag = "h1",
}) {
  const prefersReducedMotion = useReducedMotion();
  const elements = animateBy === "words" ? text.split(" ") : text.split("");

  if (prefersReducedMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  const yOffset = direction === "top" ? -10 : 10;

  return (
    <Tag className={`flex flex-wrap items-center ${className}`}>
      {elements.map((segment, index) => (
        <motion.span
          key={`${segment}-${index}`}
          initial={{ filter: "blur(7px)", opacity: 0, y: yOffset }}
          animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
          transition={{
            duration: 0.38,
            delay: (index * delay) / 1000,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block will-change-[transform,filter,opacity]"
        >
          {segment === " " ? "\u00A0" : segment}
          {animateBy === "words" && index < elements.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </Tag>
  );
}
