// Taom nomi yoki ID si asosida deterministik iliq gradient va belgi tanlash
// (API da rasm maydoni yo'q va tashqi linklarga bog'lanib qolmaslik uchun)
const DISH_THEMES = [
  { from: '#FDBA74', to: '#F97316', badge: '#FFF7ED', emoji: '🍲' },
  { from: '#FDE68A', to: '#F59E0B', badge: '#FFFBEB', emoji: '🍛' },
  { from: '#FCA5A5', to: '#EA580C', badge: '#FFF1F2', emoji: '🍖' },
  { from: '#FED7AA', to: '#C2410C', badge: '#FFF7ED', emoji: '🥟' },
  { from: '#A7F3D0', to: '#059669', badge: '#ECFDF5', emoji: '🍵' },
  { from: '#FBCFE8', to: '#E11D48', badge: '#FFF1F2', emoji: '🍰' },
  { from: '#FDE047', to: '#D97706', badge: '#FEFCE8', emoji: '🥐' },
  { from: '#DDD6FE', to: '#7C3AED', badge: '#F5F3FF', emoji: '🥤' },
];

const KEYWORD_EMOJIS = [
  { keys: ['osh', 'palov', 'plov'], emoji: '🍛', themeIdx: 1 },
  { keys: ['lag', 'sho', 'mastava', 'mosh'], emoji: '🍲', themeIdx: 0 },
  { keys: ['shashlik', 'kabob', 'grill', 'go'], emoji: '🍢', themeIdx: 2 },
  { keys: ['somsa', 'manti', 'xonim', 'chuchvara'], emoji: '🥟', themeIdx: 3 },
  { keys: ['choy', 'kofe', 'qahva'], emoji: '🍵', themeIdx: 4 },
  { keys: ['kompot', 'sharbat', 'suv', 'ichimlik', 'cola'], emoji: '🥤', themeIdx: 7 },
  { keys: ['chak', 'tort', 'pishiriq', 'shirin', 'halvo', 'paxlava'], emoji: '🍯', themeIdx: 5 },
  { keys: ['salat', 'achichuk', 'sabzavot'], emoji: '🥗', themeIdx: 4 },
  { keys: ['non', 'patir', 'lep'], emoji: '🫓', themeIdx: 6 },
];

export function getDishVisual(dish) {
  const name = String(dish?.name || '').toLowerCase();
  const idNum = Number(dish?.id) || 0;

  for (const item of KEYWORD_EMOJIS) {
    if (item.keys.some((k) => name.includes(k))) {
      const theme = DISH_THEMES[item.themeIdx];
      return { ...theme, emoji: item.emoji };
    }
  }

  let hash = idNum;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % 997;
  }
  return DISH_THEMES[Math.abs(hash) % DISH_THEMES.length];
}
