export type Role = 'admin' | 'manager' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export type VendorCategory =
  | 'photography' | 'videography' | 'catering' | 'decoration'
  | 'music' | 'venue' | 'florist' | 'cake' | 'transport'
  | 'makeup' | 'attire' | 'lighting' | 'other';

export interface VendorPackage {
  name: string;
  price: number;
  description?: string;
}

export interface VendorPricing {
  base?: number;
  hourly?: number;
  packages?: VendorPackage[];
}

export interface Vendor {
  id: string;
  name: string;
  category: VendorCategory;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  pricing: VendorPricing;
  rating: number;
  ratingCount: number;
  portfolio: string[];
  availability: boolean;
  description?: string;
  address?: string;
  website?: string;
  tags: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  events?: Event[];
}

export type EventType =
  | 'wedding' | 'corporate' | 'birthday' | 'baby_shower'
  | 'anniversary' | 'graduation' | 'conference' | 'other';

export type EventStatus = 'planning' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

export interface EventVendorAssignment {
  id: string;
  cost: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  serviceDescription?: string;
  notes?: string;
}

export interface Event {
  id: string;
  title: string;
  type: EventType;
  status: EventStatus;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  date: string;
  endDate?: string;
  location: string;
  budget: number;
  totalCost: number;
  guestCount?: number;
  notes?: string;
  attachments: string[];
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  vendors?: (Vendor & { EventVendor: EventVendorAssignment })[];
  creator?: User;
}

export interface DashboardMetrics {
  totalEvents: number;
  totalVendors: number;
  totalUsers: number;
  activeEvents: number;
  totalBudget: number;
  totalCost: number;
  avgBudget: number;
  profitLoss: number;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  cost: number;
  eventCount: number;
}

export interface DashboardData {
  metrics: DashboardMetrics;
  upcomingEvents: Event[];
  recentEvents: Event[];
  charts: {
    eventsByType: Array<{ type: string; count: string }>;
    eventsByStatus: Array<{ status: string; count: string }>;
    monthlyRevenue: MonthlyRevenue[];
  };
  topVendors: Array<{
    vendor: Vendor;
    bookingCount: number;
    totalRevenue: number;
  }>;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

export interface ApiError {
  error: string;
  details?: Array<{ field: string; message: string }>;
}

export interface VendorPerformanceReport {
  id: string;
  name: string;
  category: VendorCategory;
  rating: number;
  totalBookings: number;
  completedBookings: number;
  cancellationRate: number;
  totalRevenue: number;
  avgRevenuePerEvent: number;
  availability: boolean;
}

export interface EventCostReport {
  id: string;
  title: string;
  type: EventType;
  date: string;
  status: EventStatus;
  clientName: string;
  budget: number;
  totalCost: number;
  variance: number;
  variancePercent: number;
  vendors: Array<{ name: string; category: string; cost: number; status: string }>;
}
