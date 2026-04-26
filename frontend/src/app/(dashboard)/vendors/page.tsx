'use client';

import { useState, useEffect, useCallback } from 'react';
import { vendorApi } from '@/lib/api';
import { Vendor } from '@/types';
import { Header } from '@/components/layout/Header';
import { VendorCard } from '@/components/vendors/VendorCard';
import { VendorForm } from '@/components/vendors/VendorForm';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useAuth } from '@/hooks/useAuth';
import { VENDOR_CATEGORY_LABELS } from '@/lib/utils';
import { Plus, Filter, SlidersHorizontal } from 'lucide-react';
import { AxiosError } from 'axios';

const categoryOptions = [
  { value: '', label: 'All Categories' },
  ...Object.entries(VENDOR_CATEGORY_LABELS).map(([v, l]) => ({ value: v, label: l })),
];

const ratingOptions = [
  { value: '', label: 'Any Rating' },
  { value: '4', label: '4+ Stars' },
  { value: '3', label: '3+ Stars' },
  { value: '2', label: '2+ Stars' },
];

const availabilityOptions = [
  { value: '', label: 'All' },
  { value: 'true', label: 'Available' },
  { value: 'false', label: 'Unavailable' },
];

export default function VendorsPage() {
  const { canManage } = useAuth();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [minRating, setMinRating] = useState('');
  const [availability, setAvailability] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | undefined>();
  const [formLoading, setFormLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<Vendor | undefined>();

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await vendorApi.getAll({ page, limit: 12, search, category, minRating, availability });
      setVendors(data.vendors);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [page, search, category, minRating, availability]);

  useEffect(() => { fetchVendors(); }, [fetchVendors]);

  const handleSubmit = async (formData: any) => {
    setFormLoading(true);
    try {
      if (editingVendor) {
        await vendorApi.update(editingVendor.id, formData);
      } else {
        await vendorApi.create(formData);
      }
      setShowForm(false);
      setEditingVendor(undefined);
      fetchVendors();
    } catch {
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await vendorApi.delete(deleteConfirm.id);
      setDeleteConfirm(undefined);
      fetchVendors();
    } catch {}
  };

  return (
    <div>
      <Header title="Vendors" onSearch={setSearch} />
      <div className="p-6">
        <div className="flex flex-wrap gap-3 items-center mb-6">
          <Select
            options={categoryOptions}
            value={category}
            onChange={e => { setCategory(e.target.value); setPage(1); }}
            className="w-48"
          />
          <Select
            options={ratingOptions}
            value={minRating}
            onChange={e => { setMinRating(e.target.value); setPage(1); }}
            className="w-40"
          />
          <Select
            options={availabilityOptions}
            value={availability}
            onChange={e => { setAvailability(e.target.value); setPage(1); }}
            className="w-36"
          />
          <span className="text-sm text-gray-500 ml-auto">{total} vendors</span>
          {canManage && (
            <Button onClick={() => { setEditingVendor(undefined); setShowForm(true); }}>
              <Plus className="h-4 w-4" /> Add Vendor
            </Button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-600" />
          </div>
        ) : vendors.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg font-medium">No vendors found</p>
            <p className="text-sm mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {vendors.map(vendor => (
              <VendorCard
                key={vendor.id}
                vendor={vendor}
                canManage={canManage}
                onEdit={v => { setEditingVendor(v); setShowForm(true); }}
                onDelete={v => setDeleteConfirm(v)}
              />
            ))}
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

      <Modal
        open={showForm}
        onClose={() => { setShowForm(false); setEditingVendor(undefined); }}
        title={editingVendor ? 'Edit Vendor' : 'Add New Vendor'}
        size="lg"
      >
        <VendorForm
          vendor={editingVendor}
          onSubmit={handleSubmit}
          onCancel={() => { setShowForm(false); setEditingVendor(undefined); }}
          isLoading={formLoading}
        />
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(undefined)} title="Delete Vendor" size="sm">
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete <strong>{deleteConfirm?.name}</strong>? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteConfirm(undefined)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete Vendor</Button>
        </div>
      </Modal>
    </div>
  );
}
