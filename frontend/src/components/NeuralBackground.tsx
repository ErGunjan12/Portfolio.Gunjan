import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export const NeuralBackground: React.FC = () => {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#F8F9FF] transition-colors duration-500 dark:bg-[#040714]"
    >
      <div className="bg-editorial-grid absolute inset-0 opacity-85" />

      {/* Primary Aurora Curtain - Top Left Purple & Violet */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { x: [0, 36, -16, 0], y: [0, -24, 18, 0], scale: [1, 1.08, 0.96, 1] }
        }
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-36 -top-36 h-[34rem] w-[42rem] rounded-full bg-gradient-to-br from-[#7047EB]/12 via-[#3478F6]/10 to-[#06B6D4]/8 blur-[130px] dark:from-purple-600/30 dark:via-violet-600/20 dark:to-pink-500/15"
      />

      {/* Secondary Aurora Curtain - Top Right Electric Blue & Cyan */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { x: [0, -32, 20, 0], y: [0, 28, -14, 0], scale: [1, 0.95, 1.06, 1] }
        }
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-32 top-16 h-[32rem] w-[38rem] rounded-full bg-gradient-to-bl from-[#06B6D4]/12 via-[#3478F6]/10 to-[#7047EB]/10 blur-[130px] dark:from-cyan-400/25 dark:via-blue-600/25 dark:to-indigo-600/20"
      />

      {/* Subtle Lower Glow */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { x: [0, 28, -22, 0], y: [0, -20, 12, 0] }
        }
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-14rem] left-1/3 h-[28rem] w-[40rem] rounded-full bg-gradient-to-tr from-[#7047EB]/10 via-[#3478F6]/8 to-[#06B6D4]/12 blur-[140px] dark:from-pink-500/18 dark:via-purple-600/18 dark:to-cyan-500/18"
      />

      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#F8F9FF]/35 to-[#F8F9FF] dark:via-[#040714]/45 dark:to-[#040714]" />
    </div>
  );
};
