'use client';

import { useEffect, useState } from 'react';
import { dashboardApi } from '@/lib/api';
import { DashboardData } from '@/types';
import { Header } from '@/components/layout/Header';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import { EventTypeChart } from '@/components/dashboard/EventTypeChart';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDate, formatCurrency, EVENT_TYPE_LABELS, EVENT_STATUS_LABELS, VENDOR_CATEGORY_LABELS } from '@/lib/utils';
import { Calendar, Building2, Users, TrendingUp, DollarSign, Activity, Star } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.get()
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-600" />
      </div>
    );
  }

  const m = data?.metrics;

  return (
    <div>
      <Header title="Dashboard" />
      <div className="p-6 space-y-6">

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Events"
            value={m?.totalEvents || 0}
            icon={<Calendar className="h-5 w-5" />}
            color="blue"
            subtitle={`${m?.activeEvents || 0} active`}
          />
          <MetricCard
            title="Total Vendors"
            value={m?.totalVendors || 0}
            icon={<Building2 className="h-5 w-5" />}
            color="purple"
          />
          <MetricCard
            title="Total Budget"
            value={m?.totalBudget || 0}
            icon={<DollarSign className="h-5 w-5" />}
            color="green"
            isCurrency
          />
          <MetricCard
            title="Profit / Loss"
            value={m?.profitLoss || 0}
            icon={<TrendingUp className="h-5 w-5" />}
            color={(m?.profitLoss || 0) >= 0 ? 'green' : 'red'}
            isCurrency
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Revenue vs Cost (This Year)</CardTitle>
            </CardHeader>
            <CardContent>
              <RevenueChart data={data?.charts.monthlyRevenue || []} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Events by Type</CardTitle>
            </CardHeader>
            <CardContent>
              <EventTypeChart data={data?.charts.eventsByType || []} />
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Events */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
              <Link href="/events" className="text-sm text-brand-600 hover:underline">View all</Link>
            </CardHeader>
            <CardContent>
              {(data?.upcomingEvents?.length || 0) === 0 ? (
                <p className="text-gray-400 text-sm text-center py-6">No upcoming events</p>
              ) : (
                <div className="space-y-3">
                  {data?.upcomingEvents.map(event => (
                    <div key={event.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{event.title}</p>
                        <div className="flex gap-2 items-center mt-0.5">
                          <span className="text-xs text-gray-500">{formatDate(event.date)}</span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-500">{event.clientName}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="default">{EVENT_TYPE_LABELS[event.type]}</Badge>
                        <span className="text-sm font-medium text-gray-700">{formatCurrency(event.budget)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Vendors */}
          <Card>
            <CardHeader>
              <CardTitle>Top Vendors</CardTitle>
              <Link href="/vendors" className="text-sm text-brand-600 hover:underline">View all</Link>
            </CardHeader>
            <CardContent>
              {(data?.topVendors?.length || 0) === 0 ? (
                <p className="text-gray-400 text-sm text-center py-6">No vendor data</p>
              ) : (
                <div className="space-y-3">
                  {data?.topVendors.map(({ vendor, bookingCount, totalRevenue }) => (
                    <div key={vendor.id} className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-brand-50 flex items-center justify-center flex-shrink-0">
                        <Building2 className="h-4 w-4 text-brand-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{vendor.name}</p>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                          <span className="text-xs text-gray-500">{vendor.rating} · {bookingCount} bookings</span>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-gray-700">{formatCurrency(totalRevenue)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
