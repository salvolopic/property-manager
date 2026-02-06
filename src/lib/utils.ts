import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

export function getPlatformColor(platform: string): string {
  const colors: Record<string, string> = {
    booking: '#003580',
    airbnb: '#FF5A5F',
    direct: '#10B981',
    expedia: '#F59E0B',
  };
  return colors[platform] || '#6B7280';
}

export function getPlatformGradient(platform: string): string {
  const gradients: Record<string, string> = {
    booking: 'from-[#003580] to-[#0056b3]',
    airbnb: 'from-[#FF5A5F] to-[#ff7b7f]',
    direct: 'from-[#10B981] to-[#34d399]',
    expedia: 'from-[#F59E0B] to-[#fbbf24]',
  };
  return gradients[platform] || 'from-gray-500 to-gray-600';
}
