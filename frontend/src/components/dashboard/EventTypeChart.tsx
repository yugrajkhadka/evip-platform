'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { EVENT_TYPE_LABELS, VENDOR_CATEGORY_COLORS } from '@/lib/utils';

interface EventTypeChartProps {
  data: Array<{ type: string; count: string | number }>;
}

const COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899', '#10b981', '#f97316', '#06b6d4', '#6b7280'];

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-lg text-sm">
      <p className="font-medium">{EVENT_TYPE_LABELS[payload[0].name] || payload[0].name}</p>
      <p className="text-gray-600">{payload[0].value} events</p>
    </div>
  );
};

export function EventTypeChart({ data }: EventTypeChartProps) {
  const chartData = data.map(d => ({
    name: d.type,
    value: parseInt(String(d.count)),
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={95}
          paddingAngle={3}
          dataKey="value"
        >
          {chartData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(value) => EVENT_TYPE_LABELS[value] || value}
          wrapperStyle={{ fontSize: 12 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
