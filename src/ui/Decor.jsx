import React from 'react';
import { motion } from 'framer-motion';
import { Flower, Leaf, Sparkle, DNA, Chromosome, PlantCell } from './Art.jsx';

// عناصر خلفية عائمة بحركة هادئة
const floaty = (d = 0, y = 10, dur = 7) => ({
  animate: { y: [0, -y, 0], rotate: [0, 4, 0] },
  transition: { duration: dur, repeat: Infinity, ease: 'easeInOut', delay: d },
});

export default function Background({ decorations = true }) {
  return (
    <div className="bg" aria-hidden="true">
      {decorations && (
        <>
          <motion.div className="float" style={{ top: '9%', right: '-18px' }} {...floaty(0, 12, 8)}><Leaf size={70} /></motion.div>
          <motion.div className="float" style={{ top: '40%', left: '-14px' }} {...floaty(1, 10, 9)}><DNA width={44} height={120} /></motion.div>
          <motion.div className="float" style={{ bottom: '12%', right: '4%' }} {...floaty(2, 8, 7)}><Chromosome size={42} /></motion.div>
          <motion.div className="float" style={{ bottom: '4%', left: '6%', opacity: .45 }} {...floaty(.5, 8, 10)}><PlantCell size={64} /></motion.div>
          <motion.div className="float" style={{ top: '3%', left: '8%' }} {...floaty(1.5, 6, 6)}><Flower size={34} /></motion.div>
          {[[14, 22], [72, 12], [30, 88], [85, 60], [55, 35]].map(([x, y], i) => (
            <motion.div key={i} className="float" style={{ left: `${x}%`, top: `${y}%` }}
              animate={{ opacity: [0.15, 0.8, 0.15], scale: [0.7, 1.1, 0.7] }} transition={{ duration: 3 + i, repeat: Infinity, delay: i * 0.7 }}>
              <Sparkle size={10 + (i % 3) * 4} color={i % 2 ? '#D8B978' : '#c9b6ea'} />
            </motion.div>
          ))}
        </>
      )}
    </div>
  );
}
