import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { CHART_COLORS } from '../../lib/utils/constants';

interface ChartData {
  name: string;
  count: number;
}

interface BranchesByBrandChartProps {
  data: ChartData[];
}

export default function BranchesByBrandChart({ data }: BranchesByBrandChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-[260px] text-zinc-400 text-sm">
        لا توجد بيانات علامات تجارية لعرضها
      </div>
    );
  }

  return (
    <div className="w-full h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={60}
            outerRadius={85}
            paddingAngle={4}
            dataKey="count"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(24, 24, 27, 0.9)',
              border: '1px solid rgba(63, 63, 70, 0.4)',
              borderRadius: '12px',
              color: '#fff',
              fontSize: '12px',
              fontFamily: 'system-ui',
              direction: 'rtl',
            }}
            itemStyle={{ color: '#fff' }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle"
            iconSize={8}
            formatter={(value, entry: any) => {
              const item = data.find(d => d.name === value);
              return (
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  {value} ({item?.count || 0})
                </span>
              );
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
