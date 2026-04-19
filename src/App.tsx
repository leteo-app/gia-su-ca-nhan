/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";

export default function App() {
  const navItems = [
    { id: "01", label: "COLLECTIVE" },
    { id: "02", label: "ARCHIVE" },
    { id: "03", label: "DIALOGUE" },
    { id: "04", label: "ABOUT" },
  ];

  return (
    <div className="min-h-screen w-full bg-bg text-ink overflow-hidden selection:bg-accent selection:text-bg">
      <div className="max-w-[1440px] mx-auto h-screen p-8 md:p-16 grid grid-cols-12 grid-rows-12 gap-4 relative">
        
        {/* Header Background Text */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="header-gia col-start-1 col-end-13 row-start-1 row-end-4 z-10 -ml-4 pointer-events-none select-none"
        >
          GIA
        </motion.h1>

        {/* Navigation */}
        <motion.nav 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="col-start-1 col-end-4 row-start-5 row-end-10 flex flex-col gap-6 pt-10"
        >
          {navItems.map((item) => (
            <div key={item.id} className="group flex items-center gap-4 cursor-pointer">
              <span className="font-serif italic opacity-40 text-sm group-hover:opacity-100 transition-opacity">
                {item.id}
              </span>
              <span className="text-[11px] font-semibold tracking-[0.2em] group-hover:text-accent transition-colors">
                {item.label}
              </span>
            </div>
          ))}
        </motion.nav>

        {/* Main Visual */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="col-start-4 col-end-10 row-start-3 row-end-11 bg-[#E6E2DF] main-visual-shape relative overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.05)]"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-accent/10 z-10" />
          <div 
            className="w-full h-full"
            style={{ 
              background: 'repeating-linear-gradient(45deg, #e0ddd8, #e0ddd8 10px, #dbd7d2 10px, #dbd7d2 20px)' 
            }} 
          />
        </motion.div>

        {/* Tagline */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="col-start-10 col-end-13 row-start-5 row-end-8 font-serif text-3xl md:text-4xl italic leading-[1.1] text-accent pl-5"
        >
          Curating the<br />unseen essence<br />of form.
        </motion.div>

        {/* Description */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="col-start-10 col-end-13 row-start-8 row-end-12 flex flex-col justify-end pl-5"
        >
          <div className="fine-line mb-6" />
          <p className="text-[13px] leading-relaxed text-ink/60 max-w-[240px]">
            Gia is a multidisciplinary studio focused on the intersection of tactile materiality and digital minimalism. Based in Milan, serving global perspectives.
          </p>
        </motion.div>

        {/* Footer Meta */}
        <motion.footer 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="col-start-1 col-end-13 row-start-12 row-end-13 flex justify-between items-end text-[10px] uppercase tracking-[0.1em]"
        >
          <span>Established MMXXIV</span>
          <span>Private View / Invitation Only</span>
          <span className="hidden md:block">Scroll to explore &mdash; wait, no scrolling.</span>
        </motion.footer>

        {/* Floating CTA */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.5, type: "spring", stiffness: 260, damping: 20 }}
          className="absolute bottom-16 right-16 w-32 h-32 rounded-full border border-accent bg-white flex items-center justify-center text-center text-[11px] uppercase tracking-[0.1em] text-accent cursor-pointer z-20 hover:bg-accent hover:text-white transition-colors duration-500 shadow-xl"
        >
          Request<br />Access
        </motion.button>

      </div>
    </div>
  );
}
