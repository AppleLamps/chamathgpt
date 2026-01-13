import React, { useState } from 'react';
import { CHAMATH_AVATAR_URL, FALLBACK_CHAMATH_AVATAR_URL } from '../constants';

interface ChamathAvatarProps {
  className?: string;
}

const ChamathAvatar: React.FC<ChamathAvatarProps> = ({ className }) => {
  const [imgSrc, setImgSrc] = useState(CHAMATH_AVATAR_URL);

  const handleError = () => {
    if (imgSrc !== FALLBACK_CHAMATH_AVATAR_URL) {
      setImgSrc(FALLBACK_CHAMATH_AVATAR_URL);
    }
  };

  return (
    <img 
      src={imgSrc} 
      alt="Chamath" 
      className={className}
      onError={handleError}
    />
  );
};

export default ChamathAvatar;
