import { Vendor } from '@/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { VENDOR_CATEGORY_LABELS, formatCurrency } from '@/lib/utils';
import { Star, Mail, Phone, Globe, Edit2, Trash2, CheckCircle, XCircle } from 'lucide-react';

interface VendorCardProps {
  vendor: Vendor;
  onEdit?: (vendor: Vendor) => void;
  onDelete?: (vendor: Vendor) => void;
  canManage?: boolean;
}

export function VendorCard({ vendor, onEdit, onDelete, canManage }: VendorCardProps) {
  return (
    <Card className="hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{vendor.name}</h3>
          <Badge variant="info" className="mt-1">
            {VENDOR_CATEGORY_LABELS[vendor.category]}
          </Badge>
        </div>
        <div className={`flex items-center gap-1 ml-2 ${vendor.availability ? 'text-green-600' : 'text-gray-400'}`}>
          {vendor.availability
            ? <CheckCircle className="h-5 w-5" />
            : <XCircle className="h-5 w-5" />}
        </div>
      </div>

      <div className="flex items-center gap-1 mb-3">
        {[1, 2, 3, 4, 5].map(star => (
          <Star
            key={star}
            className={`h-4 w-4 ${star <= Math.round(vendor.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}`}
          />
        ))}
        <span className="text-sm text-gray-500 ml-1">({vendor.ratingCount})</span>
      </div>

      <div className="space-y-1.5 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Mail className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
          <span className="truncate">{vendor.contactEmail}</span>
        </div>
        {vendor.contactPhone && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Phone className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
            <span>{vendor.contactPhone}</span>
          </div>
        )}
        {vendor.pricing?.base && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="text-xs text-gray-400">Base price:</span>
            <span className="font-medium text-gray-800">{formatCurrency(vendor.pricing.base)}</span>
          </div>
        )}
      </div>

      {canManage && (
        <div className="flex gap-2 pt-3 border-t border-gray-100">
          <Button variant="outline" size="sm" onClick={() => onEdit?.(vendor)} className="flex-1">
            <Edit2 className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => onDelete?.(vendor)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </Card>
  );
}
