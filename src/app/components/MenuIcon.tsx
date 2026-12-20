import React, { useState } from 'react';

interface MenuIconProps {
  isOpen: boolean,
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>
  size?: number; //px
  color?: string; // traits
  strokeWidth?: number; // épaisseur traits
  onClick?: () => void;
}

const MenuIcon: React.FC<MenuIconProps> = ({
  isOpen,
  setIsOpen,
  size = 24,
  color = 'currentColor',
  strokeWidth = 2,
  onClick,
}) => {
  // const [isOpen, setIsOpen] = useState(false);

  const handleClick = () => {
    setIsOpen(!isOpen);
    onClick?.();
  };

  // Dimensions et paramètres du SVG
  const center = size / 2;
  const lineLength = size * 0.7;   // environ 70% de la taille
  const lineY1 = center - lineLength / 2;
  const lineY2 = center;
  const lineY3 = center + lineLength / 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      onClick={handleClick}
      style={{ cursor: 'pointer' }}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Première ligne (haut) */}
      <line
        x1={center - lineLength / 2}
        y1={lineY1}
        x2={center + lineLength / 2}
        y2={lineY1}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        style={{
          transformOrigin: `${center}px ${lineY1}px`,
          transition: 'transform 0.3s ease-in-out, opacity 0.2s ease-in-out',
          transform: isOpen ? 'rotate(45deg) translateY(25%) translateX(25%)' : 'rotate(0deg)',
        }}
      />
      {/* Deuxième ligne (milieu) - disparaît en croix */}
      <line
        x1={center - lineLength / 2}
        y1={lineY2}
        x2={center + lineLength / 2}
        y2={lineY2}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        style={{
          transition: 'opacity 0.2s ease-in-out',
          opacity: isOpen ? 0 : 1,
        }}
      />
      {/* Troisième ligne (bas) */}
      <line
        x1={center - lineLength / 2}
        y1={lineY3}
        x2={center + lineLength / 2}
        y2={lineY3}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        style={{
          transformOrigin: `${center}px ${lineY3}px`,
          transition: 'transform 0.3s ease-in-out',
          transform: isOpen ? 'rotate(-45deg) translateY(-25%) translateX(25%)' : 'rotate(0deg)',
        }}
      />
    </svg>
  );
};

export default MenuIcon;