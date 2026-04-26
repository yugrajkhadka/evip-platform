'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Vendor, VendorCategory } from '@/types';
import { VENDOR_CATEGORY_LABELS } from '@/lib/utils';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  category: z.string().min(1, 'Category is required'),
  contactName: z.string().min(2, 'Contact name required'),
  contactEmail: z.string().email('Valid email required'),
  contactPhone: z.string().optional(),
  description: z.string().optional(),
  address: z.string().optional(),
  website: z.string().url().optional().or(z.literal('')),
  availability: z.boolean().default(true),
  pricing: z.object({
    base: z.coerce.number().min(0).optional(),
    hourly: z.coerce.number().min(0).optional(),
  }).optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const categoryOptions = Object.entries(VENDOR_CATEGORY_LABELS).map(([value, label]) => ({ value, label }));

interface VendorFormProps {
  vendor?: Vendor;
  onSubmit: (data: FormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function VendorForm({ vendor, onSubmit, onCancel, isLoading }: VendorFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: vendor ? {
      name: vendor.name,
      category: vendor.category,
      contactName: vendor.contactName,
      contactEmail: vendor.contactEmail,
      contactPhone: vendor.contactPhone || '',
      description: vendor.description || '',
      address: vendor.address || '',
      website: vendor.website || '',
      availability: vendor.availability,
      pricing: { base: vendor.pricing?.base, hourly: vendor.pricing?.hourly },
      notes: vendor.notes || '',
    } : { availability: true },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Vendor Name" error={errors.name?.message} required {...register('name')} />
        <Select
          label="Category"
          options={categoryOptions}
          placeholder="Select category"
          error={errors.category?.message}
          required
          {...register('category')}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Contact Name" error={errors.contactName?.message} required {...register('contactName')} />
        <Input label="Contact Email" type="email" error={errors.contactEmail?.message} required {...register('contactEmail')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Phone" error={errors.contactPhone?.message} {...register('contactPhone')} />
        <Input label="Website" placeholder="https://" error={errors.website?.message} {...register('website')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Base Price ($)" type="number" step="0.01" error={errors.pricing?.base?.message} {...register('pricing.base')} />
        <Input label="Hourly Rate ($)" type="number" step="0.01" error={errors.pricing?.hourly?.message} {...register('pricing.hourly')} />
      </div>

      <Input label="Address" error={errors.address?.message} {...register('address')} />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          rows={3}
          {...register('description')}
        />
      </div>

      <div className="flex items-center gap-2">
        <input type="checkbox" id="availability" {...register('availability')} className="rounded border-gray-300" />
        <label htmlFor="availability" className="text-sm font-medium text-gray-700">Currently Available</label>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={isLoading}>
          {vendor ? 'Update Vendor' : 'Create Vendor'}
        </Button>
      </div>
    </form>
  );
}
