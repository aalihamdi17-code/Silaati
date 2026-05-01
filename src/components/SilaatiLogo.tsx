import React from 'react';
import { motion } from 'motion/react';

export const SilaatiLogo: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <motion.div 
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`relative ${className}`}
    >
      <svg width="100%" height="100%" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Background rounded square - Emerald Green */}
        <rect width="512" height="512" rx="120" fill="#064E3B" />
        
        {/* White circle background */}
        <circle cx="256" cy="256" r="200" fill="white" />
        
        {/* The Cargo Area Container (Truck Box) */}
        <rect x="94" y="174" width="226" height="150" rx="8" fill="#FFFFFF" stroke="#064E3B" strokeWidth="8" />
        
        {/* Detailed Truck - Cabin */}
        <path d="M320 216H400C415 216 425 226 425 241V324H320V216Z" fill="#064E3B" />
        <path d="M425 241L450 280V324H425V241Z" fill="#064E3B" />
        {/* Windshield */}
        <path d="M370 230H405L415 260H370V230Z" fill="white" opacity="0.9" />
        
        {/* Wheels */}
        <circle cx="166" cy="354" r="34" fill="#064E3B" />
        <circle cx="166" cy="354" r="22" fill="white" />
        <circle cx="166" cy="354" r="14" fill="#064E3B" />
        
        <circle cx="376" cy="354" r="34" fill="#064E3B" />
        <circle cx="376" cy="354" r="22" fill="white" />
        <circle cx="376" cy="354" r="14" fill="#064E3B" />

        {/* Cargo Icons inside the truck */}
        {/* Hourglass */}
        <path d="M115 210H150L132 250L150 290H115L132 250L115 210Z" fill="#E2E8F0" />
        <path d="M125 260L140 260L132 280L125 260Z" fill="#3B82F6" />
        <rect x="115" y="205" width="35" height="5" fill="#F97316" />
        <rect x="115" y="290" width="35" height="5" fill="#F97316" />

        {/* Grocery Bag */}
        <rect x="160" y="245" width="45" height="55" rx="4" fill="#84CC16" />
        <path d="M165 215L175 245M190 215L180 245" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
        <circle cx="195" cy="285" r="12" fill="#EF4444" /> {/* Apple */}

        {/* Boxes / Books */}
        <rect x="215" y="205" width="55" height="15" rx="2" fill="#BE185D" />
        <rect x="215" y="222" width="55" height="15" rx="2" fill="#10B981" />
        <rect x="215" y="239" width="55" height="15" rx="2" fill="#F59E0B" />
        
        {/* Tool Box */}
        <rect x="215" y="258" width="60" height="55" rx="4" fill="#D97706" />
        <path d="M230 275L260 295M260 275L230 295" stroke="#1B4F5E" strokeWidth="4" />

        {/* Colorful Bottles/Tubes */}
        <rect x="280" y="205" width="18" height="60" rx="4" fill="#65A30D" />
        <rect x="300" y="205" width="18" height="60" rx="4" fill="#FBBF24" />
        <rect x="320" y="205" width="18" height="60" rx="4" fill="#BE123C" />
        
        {/* Spare Tire icon inside cargo */}
        <circle cx="300" cy="285" r="28" fill="#1B4F5E" />
        <circle cx="300" cy="285" r="18" fill="white" />
        <circle cx="300" cy="285" r="8" fill="#1B4F5E" />

        {/* The Arching Arrow */}
        {/* Tail gradients/arcs */}
        <path d="M75 285C75 180 140 100 240 100" stroke="#78B343" strokeWidth="12" strokeLinecap="round" fill="none" opacity="0.6" />
        <path d="M85 295C85 190 150 110 250 110" stroke="#F39200" strokeWidth="12" strokeLinecap="round" fill="none" opacity="0.4" />
        
        {/* Main Orange Arrow Body */}
        <path d="M60 280C60 160 120 105 245 105L235 75L285 115L235 155L245 125C140 125 80 180 80 280H60Z" fill="#F39200" />
      </svg>
    </motion.div>
  );
};
