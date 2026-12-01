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
      className={`relative overflow-hidden bg-[#151D30] flex items-center justify-center select-none ${className}`}
      style={{ aspectRatio: '1/1' }}
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-110 blur-[6px] opacity-90 select-none pointer-events-none"
        referrerPolicy="no-referrer"
        loading="eager"
        decoding="async"
      />
      <img
        src={src}
        alt={alt}
        className="relative z-10 w-full h-full object-contain object-center select-none pointer-events-none block"
        referrerPolicy="no-referrer"
        loading="eager"
        decoding="async"
      />
    </div>
  );
};

