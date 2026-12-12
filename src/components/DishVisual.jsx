import { useEffect, useState } from 'react';
import { getDishImageUrl, getDishVisual, resolveMediaUrl } from '../utils/dishImage';

// Taom rasmi bo'lsa rasmni, aks holda iliq gradientli mahalliy illyustratsiyani ko'rsatish
export default function DishVisual({
  dish,
  imageUrl = '',
  className = 'w-full h-44',
  emojiSize = 'text-5xl',
}) {
  const resolvedUrl = resolveMediaUrl(imageUrl) || getDishImageUrl(dish);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedUrl]);

  if (resolvedUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-light-surface-container-low ${className}`}>
        <img
          src={resolvedUrl}
          alt={dish?.name || 'Taom'}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  const theme = getDishVisual(dish);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(135deg, ${theme.from} 0%, ${theme.to} 100%)`,
      }}
      aria-hidden="true"
    >
      <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full opacity-20 bg-white" />
      <div className="absolute -left-4 -top-4 w-16 h-16 rounded-full opacity-15 bg-white" />
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center shadow-sm"
        style={{ backgroundColor: theme.badge }}
      >
        <span className={emojiSize} role="img" aria-label={dish?.name || 'Taom'}>
          {theme.emoji}
        </span>
      </div>
    </div>
  );
}
