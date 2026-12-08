'use client';

import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/90">
      <motion.div
        className="flex flex-col items-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="h-44 w-44 md:h-52 md:w-52">
          <DotLottieReact
            src="/animations/coffee.lottie"
            loop
            autoplay
            style={{ willChange: 'transform, opacity' }}
          />
        </motion.div>

        <motion.div variants={itemVariants} className="mt-1 flex items-center gap-2">
          <h2 className="font-semibold text-primary font-lobster text-3xl sm:text-4xl md:text-5xl">
            Xóm Cafe
          </h2>
        </motion.div>

        <motion.p
          variants={itemVariants}
          className="mt-2 sm:mt-3 text-sm sm:text-base text-muted-foreground max-w-[280px] sm:max-w-sm md:max-w-md text-center px-4"
        >
          Pha chế trải nghiệm cà phê hoàn hảo của bạn...
        </motion.p>
      </motion.div>

      <motion.div variants={itemVariants} className="h-20 w-20 md:h-28 md:w-28">
        <DotLottieReact
          src="/animations/loading-dots.lottie"
          loop
          autoplay
          style={{ willChange: 'transform, opacity' }}
        />
      </motion.div>

      <style jsx>{`
        div {
          -webkit-backdrop-filter: blur(2px);
          backdrop-filter: blur(2px);
        }
        @media (prefers-reduced-motion: reduce) {
          .motion-div {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </div>
  );
}
