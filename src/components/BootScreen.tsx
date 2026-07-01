"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

const bootLines = ["Loading Game Archive...", "Indexing Notion shelves...", "Ready."];

export function BootScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 1750);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div className="boot-overlay" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
          <div className="w-[min(28rem,calc(100vw-2rem))] border border-[#7fd1c8] bg-[#082622] p-4 shadow-2xl">
            <div className="mb-3 border-b border-[#2d7b73] pb-2 text-sm">Library Terminal BIOS v2026</div>
            <div className="grid gap-2 text-sm">
              {bootLines.map((line, index) => (
                <motion.div
                  key={line}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.38 }}
                >
                  {">"} {line}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
