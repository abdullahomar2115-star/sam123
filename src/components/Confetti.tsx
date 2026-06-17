import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  delay: number;
  rotate: number;
  tx: number; // target X displacement
  ty: number; // target Y displacement
}

const COLORS = [
  '#f43f5e', // rose-500
  '#06b6d4', // cyan-500
  '#eab308', // yellow-500
  '#10b981', // emerald-500
  '#a855f7', // purple-500
  '#f97316', // orange-500
];

export const Confetti: React.FC<{ active: boolean }> = ({ active }) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!active) {
      setParticles([]);
      return;
    }

    // Generate 60 diverse particles for a spectacular burst
    const newParticles: Particle[] = Array.from({ length: 60 }).map((_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 80 + Math.random() * 220;
      const size = 6 + Math.random() * 12;

      return {
        id: i,
        x: 50, // originate in center percentage
        y: 50,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size,
        delay: Math.random() * 0.15,
        rotate: Math.random() * 360,
        tx: Math.cos(angle) * velocity,
        ty: Math.sin(angle) * velocity - (50 + Math.random() * 100), // bias upwards
      };
    });

    setParticles(newParticles);
  }, [active]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      <AnimatePresence>
        {active &&
          particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute rounded-sm origin-center"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
              }}
              initial={{
                x: 0,
                y: 0,
                scale: 0,
                opacity: 1,
                rotate: 0,
              }}
              animate={{
                x: p.tx,
                y: p.ty,
                scale: [0, 1.2, 0.8, 0],
                opacity: [1, 1, 0.8, 0],
                rotate: p.rotate + 720,
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 1.6,
                ease: 'easeOut',
                delay: p.delay,
              }}
            />
          ))}
      </AnimatePresence>
    </div>
  );
};
