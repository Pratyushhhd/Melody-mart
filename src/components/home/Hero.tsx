"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

const container: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.15 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

export default function Hero() {
  return (
    <section className="container mx-auto flex flex-col items-center px-4 py-16 md:py-24">
      <motion.div
        className="mx-auto max-w-3xl text-center"
        variants={container}
        initial="hidden"
        animate="visible"
      >
        <motion.p
          variants={item}
          className="mb-4 text-sm font-medium uppercase tracking-widest text-purple-400"
        >
          Nepal&apos;s Music Destination
        </motion.p>
        <motion.h1
          variants={item}
          className="text-4xl font-bold tracking-tight text-white md:text-6xl"
        >
          Play louder. Sound better.
        </motion.h1>
        <motion.p variants={item} className="mt-6 text-lg text-zinc-400">
          Discover guitars, drums, keyboards, and audio gear curated for
          musicians across Nepal.
        </motion.p>
        <motion.div
          variants={item}
          className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Link href="/shop">
            <Button size="lg">
              Shop Now
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link href="/about">
            <Button variant="outline" size="lg">
              Learn More
            </Button>
          </Link>
        </motion.div>
      </motion.div>

      <motion.div
        className="mt-16 flex justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.6 }}
      >
        <motion.div
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-purple-400"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="h-5 w-5" />
        </motion.div>
      </motion.div>
    </section>
  );
}
