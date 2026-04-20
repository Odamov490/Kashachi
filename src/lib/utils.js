import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price, currency = "so'm") {
  return `${Number(price).toLocaleString('uz-UZ')} ${currency}`;
}

export function getAgeLabel(months, lang = 'uz') {
  if (lang === 'uz') return months < 12 ? `${months}+ oy` : `${Math.floor(months/12)}+ yosh`;
  if (lang === 'ru') return months < 12 ? `${months}+ мес` : `${Math.floor(months/12)}+ лет`;
  return months < 12 ? `${months}+ mo` : `${Math.floor(months/12)}+ yr`;
}

export function getStockStatus(qty) {
  if (qty <= 0) return 'out';
  if (qty <= 5) return 'low';
  return 'ok';
}

export function calcDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2-lat1) * Math.PI) / 180;
  const dLon = ((lng2-lng1) * Math.PI) / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export function getDiscount(price, oldPrice) {
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function truncate(str, n) {
  return str?.length > n ? str.slice(0, n) + '...' : str;
}

export function isOpen(workingHours) {
  if (!workingHours) return true;
  const days = ['sun','mon','tue','wed','thu','fri','sat'];
  const today = days[new Date().getDay()];
  const hours = workingHours[today];
  if (!hours) return false;
  const [oH, oM] = hours.open.split(':').map(Number);
  const [cH, cM] = hours.close.split(':').map(Number);
  const now = new Date().getHours()*60 + new Date().getMinutes();
  return now >= oH*60+oM && now <= cH*60+cM;
}
