import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CHART_COLORS } from '../../lib/utils/constants';

interface ChartData {
  name: string;
  count: number;
}

interface BranchesByRegionChartProps {
  data: ChartData[];
}

export default function BranchesByRegionChart({ data }: BranchesByRegionChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[260px] text-zinc-400 text-sm">
        لا توجد بيانات مناطق لعرضها
      </div>
    );
  }

  return (
    <div className="w-full h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 10, left: -20, bottom: 5 }}
          barSize={32}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(228, 228, 231, 0.2)" />
          <XAxis 
            dataKey="name" 
            tickLine={false} 
            axisLine={false}
            tick={{ fill: '#888888', fontSize: 10 }}
          />
          <YAxis 
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fill: '#888888', fontSize: 10 }}
          />
          <Tooltip
            cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
            contentStyle={{
              backgroundColor: 'rgba(24, 24, 27, 0.9)',
              border: '1px solid rgba(63, 63, 70, 0.4)',
              borderRadius: '12px',
              color: '#fff',
              fontSize: '12px',
              fontFamily: 'system-ui',
              direction: 'rtl',
            }}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={CHART_COLORS[(index + 1) % CHART_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
