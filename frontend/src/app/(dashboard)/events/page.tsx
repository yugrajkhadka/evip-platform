'use client';

import { useState, useEffect, useCallback } from 'react';
import { eventApi } from '@/lib/api';
import { Event } from '@/types';
import { Header } from '@/components/layout/Header';
import { EventCard } from '@/components/events/EventCard';
import { EventForm } from '@/components/events/EventForm';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useAuth } from '@/hooks/useAuth';
import { EVENT_TYPE_LABELS, EVENT_STATUS_LABELS } from '@/lib/utils';
import { Plus, LayoutGrid, List } from 'lucide-react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, EmptyState } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { formatDate, formatCurrency } from '@/lib/utils';

const typeOptions = [
  { value: '', label: 'All Types' },
  ...Object.entries(EVENT_TYPE_LABELS).map(([v, l]) => ({ value: v, label: l })),
];

const statusOptions = [
  { value: '', label: 'All Statuses' },
  ...Object.entries(EVENT_STATUS_LABELS).map(([v, l]) => ({ value: v, label: l })),
];

const statusVariants: Record<string, any> = {
  planning: 'warning', confirmed: 'info', in_progress: 'purple', completed: 'success', cancelled: 'danger',
};

export default function EventsPage() {
  const { canManage } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | undefined>();
  const [formLoading, setFormLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<Event | undefined>();

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await eventApi.getAll({ page, limit: 12, search, type, status });
      setEvents(data.events);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [page, search, type, status]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleSubmit = async (formData: any) => {
    setFormLoading(true);
    try {
      if (editingEvent) {
        await eventApi.update(editingEvent.id, formData);
      } else {
        await eventApi.create(formData);
      }
      setShowForm(false);
      setEditingEvent(undefined);
      fetchEvents();
    } catch {
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await eventApi.delete(deleteConfirm.id);
      setDeleteConfirm(undefined);
      fetchEvents();
    } catch {}
  };

  return (
    <div>
      <Header title="Events" onSearch={setSearch} />
      <div className="p-6">
        <div className="flex flex-wrap gap-3 items-center mb-6">
          <Select options={typeOptions} value={type} onChange={e => { setType(e.target.value); setPage(1); }} className="w-44" />
          <Select options={statusOptions} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }} className="w-44" />
          <span className="text-sm text-gray-500 ml-auto">{total} events</span>
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button onClick={() => setViewMode('grid')} className={`p-2 ${viewMode === 'grid' ? 'bg-brand-600 text-white' : 'bg-white text-gray-500'}`}><LayoutGrid className="h-4 w-4" /></button>
            <button onClick={() => setViewMode('list')} className={`p-2 ${viewMode === 'list' ? 'bg-brand-600 text-white' : 'bg-white text-gray-500'}`}><List className="h-4 w-4" /></button>
          </div>
          {canManage && (
            <Button onClick={() => { setEditingEvent(undefined); setShowForm(true); }}>
              <Plus className="h-4 w-4" /> New Event
            </Button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-600" />
          </div>
        ) : viewMode === 'grid' ? (
          events.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-lg font-medium">No events found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {events.map(event => (
                <EventCard
                  key={event.id}
                  event={event}
                  canManage={canManage}
                  onEdit={e => { setEditingEvent(e); setShowForm(true); }}
                  onDelete={e => setDeleteConfirm(e)}
                />
              ))}
            </div>
          )
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Budget</TableHead>
                  <TableHead>Cost</TableHead>
                  <TableHead>Status</TableHead>
                  {canManage && <TableHead>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.length === 0 ? (
                  <EmptyState message="No events found" />
                ) : events.map(event => (
                  <TableRow key={event.id}>
                    <TableCell className="font-medium">{event.title}</TableCell>
                    <TableCell>{EVENT_TYPE_LABELS[event.type]}</TableCell>
                    <TableCell>{event.clientName}</TableCell>
                    <TableCell>{formatDate(event.date)}</TableCell>
                    <TableCell>{formatCurrency(event.budget)}</TableCell>
                    <TableCell className={event.totalCost > event.budget ? 'text-red-500 font-medium' : ''}>
                      {formatCurrency(event.totalCost)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariants[event.status]}>{EVENT_STATUS_LABELS[event.status]}</Badge>
                    </TableCell>
                    {canManage && (
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => { setEditingEvent(event); setShowForm(true); }}>Edit</Button>
                          <Button variant="danger" size="sm" onClick={() => setDeleteConfirm(event)}>Delete</Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
            <span className="px-3 py-1.5 text-sm text-gray-600">Page {page} of {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        )}
      </div>

      <Modal open={showForm} onClose={() => { setShowForm(false); setEditingEvent(undefined); }} title={editingEvent ? 'Edit Event' : 'Create New Event'} size="xl">
        <EventForm
          event={editingEvent}
          onSubmit={handleSubmit}
          onCancel={() => { setShowForm(false); setEditingEvent(undefined); }}
          isLoading={formLoading}
        />
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(undefined)} title="Delete Event" size="sm">
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete <strong>{deleteConfirm?.title}</strong>? All vendor assignments will be removed.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteConfirm(undefined)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete Event</Button>
        </div>
      </Modal>
    </div>
  );
}
