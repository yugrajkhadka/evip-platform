import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

export function formatDate(date: string | Date, fmt = 'MMM dd, yyyy'): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, fmt);
}

export function formatPercent(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}

export const EVENT_TYPE_LABELS: Record<string, string> = {
  wedding: 'Wedding',
  corporate: 'Corporate',
  birthday: 'Birthday',
  baby_shower: 'Baby Shower',
  anniversary: 'Anniversary',
  graduation: 'Graduation',
  conference: 'Conference',
  other: 'Other',
};

export const EVENT_STATUS_LABELS: Record<string, string> = {
  planning: 'Planning',
  confirmed: 'Confirmed',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const VENDOR_CATEGORY_LABELS: Record<string, string> = {
  photography: 'Photography',
  videography: 'Videography',
  catering: 'Catering',
  decoration: 'Decoration',
  music: 'Music/DJ',
  venue: 'Venue',
  florist: 'Florist',
  cake: 'Cake',
  transport: 'Transport',
  makeup: 'Makeup',
  attire: 'Attire',
  lighting: 'Lighting',
  other: 'Other',
};

export const EVENT_STATUS_COLORS: Record<string, string> = {
  planning: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-purple-100 text-purple-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export const VENDOR_CATEGORY_COLORS: Record<string, string> = {
  photography: '#6366f1', videography: '#8b5cf6', catering: '#f59e0b',
  decoration: '#ec4899', music: '#10b981', venue: '#3b82f6',
  florist: '#84cc16', cake: '#f97316', transport: '#06b6d4',
  makeup: '#e11d48', attire: '#7c3aed', lighting: '#fbbf24', other: '#6b7280',
};

export function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
