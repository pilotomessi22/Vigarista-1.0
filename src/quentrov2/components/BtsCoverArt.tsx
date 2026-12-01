import React from 'react';

interface BtsCoverArtProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  imageUrl?: string;
  alt?: string;
}

export const BtsCoverArt: React.FC<BtsCoverArtProps> = ({
  className = '',
  imageUrl = '/sandyjunior-poster.webp',
  alt = 'Sandy e Junior',
}) => {
  const src = imageUrl || '/sandyjunior-poster.webp';
  return (
    <div
      className={`relative overflow-hidden bg-[#182023] flex items-center justify-center select-none ${className}`}
      style={{ aspectRatio: '1/1' }}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-contain object-center select-none pointer-events-none block"
        referrerPolicy="no-referrer"
        loading="eager"
        decoding="async"
      />
    </div>
  );
};

