import React from 'react';
import { motion } from 'framer-motion';
import gachaImg from './svg/niudanji.png';

const GachaMachine = () => {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px 20px',
      }}
    >
      <motion.img
        src={gachaImg}
        alt="扭蛋机"
        style={{
          width: '360px',
          maxWidth: '90vw',
          cursor: 'pointer',
          filter: 'drop-shadow(0px 18px 24px rgba(0,0,0,0.18))',
          borderRadius: '16px',
        }}
        animate={{
          y: [0, -12, 0],
        }}
        transition={{
          duration: 3,
          ease: 'easeInOut',
          repeat: Infinity,
        }}
        whileHover={{
          scale: 1.04,
          filter: 'drop-shadow(0px 22px 28px rgba(0,0,0,0.22))',
        }}
        whileTap={{
          scale: 0.96,
          rotate: [0, -4, 4, -4, 4, 0],
          transition: { duration: 0.4 },
        }}
        onClick={() => {
          console.log('扭蛋机被点击了！准备弹出内容...');
        }}
      />
    </div>
  );
};

export default GachaMachine;