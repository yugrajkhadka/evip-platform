import { Event } from '@/types';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EVENT_TYPE_LABELS, EVENT_STATUS_LABELS, formatDate, formatCurrency } from '@/lib/utils';
import { Calendar, MapPin, Users, DollarSign, Edit2, Trash2, User } from 'lucide-react';

const statusVariants: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple'> = {
  planning: 'warning',
  confirmed: 'info',
  in_progress: 'purple',
  completed: 'success',
  cancelled: 'danger',
};

interface EventCardProps {
  event: Event;
  onEdit?: (event: Event) => void;
  onDelete?: (event: Event) => void;
  canManage?: boolean;
}

export function EventCard({ event, onEdit, onDelete, canManage }: EventCardProps) {
  const budgetUsed = event.budget > 0 ? (event.totalCost / event.budget) * 100 : 0;
  const isOverBudget = event.totalCost > event.budget;

  return (
    <Card className="hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{event.title}</h3>
          <div className="flex gap-2 mt-1 flex-wrap">
            <Badge variant="default">{EVENT_TYPE_LABELS[event.type]}</Badge>
            <Badge variant={statusVariants[event.status]}>{EVENT_STATUS_LABELS[event.status]}</Badge>
          </div>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <User className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
          <span className="truncate">{event.clientName}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
          <span>{formatDate(event.date)}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <MapPin className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
          <span className="truncate">{event.location}</span>
        </div>
        {event.vendors && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Users className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
            <span>{event.vendors.length} vendor{event.vendors.length !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Budget: {formatCurrency(event.budget)}</span>
          <span className={isOverBudget ? 'text-red-500 font-medium' : 'text-green-600'}>
            {formatCurrency(event.totalCost)} used
          </span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${isOverBudget ? 'bg-red-500' : budgetUsed > 80 ? 'bg-yellow-400' : 'bg-green-500'}`}
            style={{ width: `${Math.min(budgetUsed, 100)}%` }}
          />
        </div>
      </div>

      {canManage && (
        <div className="flex gap-2 pt-3 border-t border-gray-100">
          <Button variant="outline" size="sm" onClick={() => onEdit?.(event)} className="flex-1">
            <Edit2 className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => onDelete?.(event)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </Card>
  );
}
