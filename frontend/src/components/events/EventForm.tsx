'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Event, Vendor } from '@/types';
import { EVENT_TYPE_LABELS, EVENT_STATUS_LABELS } from '@/lib/utils';
import { vendorApi } from '@/lib/api';
import { Plus, Trash2 } from 'lucide-react';

const schema = z.object({
  title: z.string().min(2, 'Title required'),
  type: z.string().min(1, 'Type required'),
  status: z.string().default('planning'),
  clientName: z.string().min(2, 'Client name required'),
  clientEmail: z.string().email().optional().or(z.literal('')),
  clientPhone: z.string().optional(),
  date: z.string().min(1, 'Date required'),
  location: z.string().min(2, 'Location required'),
  budget: z.coerce.number().min(0, 'Budget must be positive'),
  guestCount: z.coerce.number().int().min(0).optional(),
  notes: z.string().optional(),
  vendors: z.array(z.object({
    vendorId: z.string().min(1, 'Select a vendor'),
    cost: z.coerce.number().min(0),
    status: z.string().default('pending'),
    serviceDescription: z.string().optional(),
  })).default([]),
});

type FormData = z.infer<typeof schema>;

const typeOptions = Object.entries(EVENT_TYPE_LABELS).map(([v, l]) => ({ value: v, label: l }));
const statusOptions = Object.entries(EVENT_STATUS_LABELS).map(([v, l]) => ({ value: v, label: l }));
const vendorStatusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'cancelled', label: 'Cancelled' },
];

interface EventFormProps {
  event?: Event;
  onSubmit: (data: FormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function EventForm({ event, onSubmit, onCancel, isLoading }: EventFormProps) {
  const [vendors, setVendors] = useState<Vendor[]>([]);

  const { register, handleSubmit, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: event ? {
      title: event.title,
      type: event.type,
      status: event.status,
      clientName: event.clientName,
      clientEmail: event.clientEmail || '',
      clientPhone: event.clientPhone || '',
      date: event.date,
      location: event.location,
      budget: event.budget,
      guestCount: event.guestCount,
      notes: event.notes || '',
      vendors: event.vendors?.map(v => ({
        vendorId: v.id,
        cost: v.EventVendor?.cost || 0,
        status: v.EventVendor?.status || 'pending',
        serviceDescription: v.EventVendor?.serviceDescription || '',
      })) || [],
    } : { status: 'planning', vendors: [] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'vendors' });

  useEffect(() => {
    vendorApi.getAll({ limit: 100 }).then(({ data }) => setVendors(data.vendors || [])).catch(() => {});
  }, []);

  const vendorOptions = vendors.map(v => ({ value: v.id, label: `${v.name} (${v.category})` }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Event Title" error={errors.title?.message} required {...register('title')} />
        <Select label="Event Type" options={typeOptions} placeholder="Select type" error={errors.type?.message} required {...register('type')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Client Name" error={errors.clientName?.message} required {...register('clientName')} />
        <Input label="Client Email" type="email" error={errors.clientEmail?.message} {...register('clientEmail')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input label="Date" type="date" error={errors.date?.message} required {...register('date')} />
        <Input label="Budget ($)" type="number" step="0.01" error={errors.budget?.message} required {...register('budget')} />
        <Select label="Status" options={statusOptions} {...register('status')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Location" error={errors.location?.message} required {...register('location')} />
        <Input label="Guest Count" type="number" {...register('guestCount')} />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" rows={2} {...register('notes')} />
      </div>

      <div className="border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-semibold text-gray-700">Assigned Vendors</h4>
          <Button type="button" variant="outline" size="sm" onClick={() => append({ vendorId: '', cost: 0, status: 'pending', serviceDescription: '' })}>
            <Plus className="h-3.5 w-3.5" /> Add Vendor
          </Button>
        </div>
        {fields.length === 0 && <p className="text-sm text-gray-400 text-center py-2">No vendors assigned yet.</p>}
        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
              <div className="col-span-4">
                <Select options={vendorOptions} placeholder="Select vendor" {...register(`vendors.${index}.vendorId`)} />
              </div>
              <div className="col-span-2">
                <Input type="number" placeholder="Cost" step="0.01" {...register(`vendors.${index}.cost`)} />
              </div>
              <div className="col-span-2">
                <Select options={vendorStatusOptions} {...register(`vendors.${index}.status`)} />
              </div>
              <div className="col-span-3">
                <Input placeholder="Service description" {...register(`vendors.${index}.serviceDescription`)} />
              </div>
              <div className="col-span-1 pt-0.5">
                <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
                  <Trash2 className="h-4 w-4 text-red-400" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={isLoading}>{event ? 'Update Event' : 'Create Event'}</Button>
      </div>
    </form>
  );
}
