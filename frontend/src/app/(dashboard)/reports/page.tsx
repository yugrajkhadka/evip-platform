'use client';

import { useState, useEffect } from 'react';
import { reportApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, EmptyState } from '@/components/ui/Table';
import { useAuth } from '@/hooks/useAuth';
import { formatCurrency, formatDate, VENDOR_CATEGORY_LABELS, EVENT_TYPE_LABELS } from '@/lib/utils';
import { VendorPerformanceReport, EventCostReport } from '@/types';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  LineChart, Line,
} from 'recharts';
import { Download, TrendingUp, TrendingDown, Star } from 'lucide-react';

const reportTabs = [
  { id: 'vendor', label: 'Vendor Performance' },
  { id: 'events', label: 'Event Cost Breakdown' },
  { id: 'pl', label: 'Profit & Loss' },
];

export default function ReportsPage() {
  const { canManage } = useAuth();
  const [activeTab, setActiveTab] = useState('vendor');
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [vendorData, setVendorData] = useState<VendorPerformanceReport[]>([]);
  const [eventData, setEventData] = useState<{ summary: any; breakdown: EventCostReport[] } | null>(null);
  const [plData, setPlData] = useState<any>(null);

  const [filters, setFilters] = useState({ startDate: '', endDate: '', category: '', year: String(new Date().getFullYear()) });

  useEffect(() => {
    loadReport();
  }, [activeTab, filters]);

  const loadReport = async () => {
    setLoading(true);
    try {
      if (activeTab === 'vendor') {
        const { data } = await reportApi.getVendorPerformance({ category: filters.category, startDate: filters.startDate, endDate: filters.endDate });
        setVendorData(data.report);
      } else if (activeTab === 'events') {
        const { data } = await reportApi.getEventCosts({ startDate: filters.startDate, endDate: filters.endDate });
        setEventData(data);
      } else {
        const { data } = await reportApi.getProfitLoss({ year: filters.year });
        setPlData(data);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'pdf' | 'csv') => {
    if (!canManage) return;
    setExporting(true);
    try {
      const type = activeTab === 'vendor' ? 'vendors' : 'events';
      const { data } = await reportApi.export({ type, format, startDate: filters.startDate, endDate: filters.endDate });
      const url = URL.createObjectURL(new Blob([data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `evip-report.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <Header title="Reports & Analytics" />
      <div className="p-6 space-y-6">
        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
          {reportTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <Card>
          <div className="flex flex-wrap gap-4 items-end">
            <Input
              label="Start Date"
              type="date"
              value={filters.startDate}
              onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))}
              className="w-44"
            />
            <Input
              label="End Date"
              type="date"
              value={filters.endDate}
              onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))}
              className="w-44"
            />
            {activeTab === 'vendor' && (
              <Select
                label="Category"
                options={[{ value: '', label: 'All' }, ...Object.entries(VENDOR_CATEGORY_LABELS).map(([v, l]) => ({ value: v, label: l }))]}
                value={filters.category}
                onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
                className="w-44"
              />
            )}
            {activeTab === 'pl' && (
              <Select
                label="Year"
                options={[2022, 2023, 2024, 2025, 2026].map(y => ({ value: String(y), label: String(y) }))}
                value={filters.year}
                onChange={e => setFilters(f => ({ ...f, year: e.target.value }))}
                className="w-32"
              />
            )}
            <div className="ml-auto flex gap-2">
              {canManage && (
                <>
                  <Button variant="outline" size="sm" onClick={() => handleExport('csv')} loading={exporting}>
                    <Download className="h-4 w-4" /> CSV
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleExport('pdf')} loading={exporting}>
                    <Download className="h-4 w-4" /> PDF
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-600" />
          </div>
        ) : (
          <>
            {/* Vendor Performance */}
            {activeTab === 'vendor' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Vendor Bookings Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={vendorData.slice(0, 10)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="totalBookings" name="Bookings" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="completedBookings" name="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card padding={false}>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Vendor</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Bookings</TableHead>
                        <TableHead>Completed</TableHead>
                        <TableHead>Cancel Rate</TableHead>
                        <TableHead>Total Revenue</TableHead>
                        <TableHead>Avg/Event</TableHead>
                        <TableHead>Available</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {vendorData.length === 0 ? (
                        <EmptyState message="No vendor data" />
                      ) : vendorData.map(v => (
                        <TableRow key={v.id}>
                          <TableCell className="font-medium">{v.name}</TableCell>
                          <TableCell>{VENDOR_CATEGORY_LABELS[v.category]}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
                              {v.rating}
                            </div>
                          </TableCell>
                          <TableCell>{v.totalBookings}</TableCell>
                          <TableCell>{v.completedBookings}</TableCell>
                          <TableCell>
                            <Badge variant={v.cancellationRate > 20 ? 'danger' : v.cancellationRate > 10 ? 'warning' : 'success'}>
                              {v.cancellationRate}%
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">{formatCurrency(v.totalRevenue)}</TableCell>
                          <TableCell>{formatCurrency(v.avgRevenuePerEvent)}</TableCell>
                          <TableCell>
                            <Badge variant={v.availability ? 'success' : 'default'}>{v.availability ? 'Yes' : 'No'}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              </div>
            )}

            {/* Event Cost Breakdown */}
            {activeTab === 'events' && eventData && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Events', value: eventData.summary.totalEvents },
                    { label: 'Total Budget', value: formatCurrency(eventData.summary.totalBudget) },
                    { label: 'Total Cost', value: formatCurrency(eventData.summary.totalCost) },
                    { label: 'Variance', value: formatCurrency(eventData.summary.totalVariance), highlight: eventData.summary.totalVariance >= 0 ? 'green' : 'red' },
                  ].map(item => (
                    <Card key={item.label}>
                      <p className="text-sm text-gray-500">{item.label}</p>
                      <p className={`text-xl font-bold mt-1 ${item.highlight === 'green' ? 'text-green-600' : item.highlight === 'red' ? 'text-red-500' : 'text-gray-900'}`}>
                        {item.value}
                      </p>
                    </Card>
                  ))}
                </div>

                <Card padding={false}>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Event</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Budget</TableHead>
                        <TableHead>Total Cost</TableHead>
                        <TableHead>Variance</TableHead>
                        <TableHead>Vendors</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {eventData.breakdown.length === 0 ? (
                        <EmptyState message="No event data" />
                      ) : eventData.breakdown.map(e => (
                        <TableRow key={e.id}>
                          <TableCell className="font-medium">{e.title}</TableCell>
                          <TableCell>{EVENT_TYPE_LABELS[e.type]}</TableCell>
                          <TableCell>{e.clientName}</TableCell>
                          <TableCell>{formatDate(e.date)}</TableCell>
                          <TableCell>{formatCurrency(e.budget)}</TableCell>
                          <TableCell>{formatCurrency(e.totalCost)}</TableCell>
                          <TableCell>
                            <div className={`flex items-center gap-1 ${e.variance >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                              {e.variance >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                              {formatCurrency(Math.abs(e.variance))}
                            </div>
                          </TableCell>
                          <TableCell>{e.vendors?.length || 0}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Card>
              </div>
            )}

            {/* Profit & Loss */}
            {activeTab === 'pl' && plData && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Revenue', value: formatCurrency(plData.annual.totalRevenue), color: 'text-gray-900' },
                    { label: 'Total Cost', value: formatCurrency(plData.annual.totalCost), color: 'text-gray-900' },
                    { label: 'Net Profit', value: formatCurrency(plData.annual.totalProfit), color: plData.annual.totalProfit >= 0 ? 'text-green-600' : 'text-red-500' },
                    { label: 'Total Events', value: plData.annual.totalEvents, color: 'text-gray-900' },
                  ].map(item => (
                    <Card key={item.label}>
                      <p className="text-sm text-gray-500">{item.label}</p>
                      <p className={`text-xl font-bold mt-1 ${item.color}`}>{item.value}</p>
                    </Card>
                  ))}
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Monthly Profit & Loss ({plData.year})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={plData.monthly}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="month" tickFormatter={m => ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m]} tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                        <Tooltip formatter={(v: number) => formatCurrency(v)} labelFormatter={m => ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(m)]} />
                        <Legend />
                        <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#3b82f6" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="cost" name="Cost" stroke="#f97316" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="profit" name="Profit" stroke="#10b981" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
