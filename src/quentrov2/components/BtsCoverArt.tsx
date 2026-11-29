import React from 'react';

interface BtsCoverArtProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  imageUrl?: string;
  alt?: string;
}

export const BtsCoverArt: React.FC<BtsCoverArtProps> = ({
  className = '',
  imageUrl = '/djavan-poster.png',
  alt = 'Djavan',
}) => {
  return (
    <div
      className={`relative overflow-hidden bg-[#EAEAEA] flex items-center justify-center select-none ${className}`}
      style={{ aspectRatio: '1/1' }}
    >
      <img
        src={imageUrl || '/djavan-poster.png'}
        alt={alt}
        className="w-full h-full object-cover object-center select-none pointer-events-none block"
        referrerPolicy="no-referrer"
        loading="eager"
        decoding="async"
      />
    </div>
  );
};

