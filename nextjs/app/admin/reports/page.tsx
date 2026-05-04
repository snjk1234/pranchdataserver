'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Database } from '@/types_db';

type ServerRow = Database['public']['Tables']['بيانات_السيرفر']['Row'];

export default function ReportsPage() {
  const supabase = createClient();

  const [servers, setServers] = useState<ServerRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchServers = useCallback(async () => {
    const { data } = await supabase.from('بيانات_السيرفر').select('*');
    setServers(data || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchServers();
  }, [fetchServers]);

  const statusCounts = servers.reduce((acc, s) => {
    acc[s.حالة_اليوزر] = (acc[s.حالة_اليوزر] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const monthlyData = servers.reduce((acc, s) => {
    const month = new Date(s.تاريخ_الانشاء).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalServers = servers.length;
  const activeServers = statusCounts['يعمل'] || 0;
  const closedServers = (statusCounts['مغلق مؤقتا'] || 0) + (statusCounts['مغلق نهائياً'] || 0);

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">التقارير والإحصائيات</h2>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-card p-6">
          <div className="text-3xl font-bold">{totalServers}</div>
          <div className="text-sm text-muted-foreground">إجمالي السيرفرات</div>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <div className="text-3xl font-bold text-green-600">{activeServers}</div>
          <div className="text-sm text-muted-foreground">سيرفرات تعمل</div>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <div className="text-3xl font-bold text-red-600">{closedServers}</div>
          <div className="text-sm text-muted-foreground">سيرفرات مغلقة</div>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <h3 className="mb-4 text-lg font-semibold">السيرفرات حسب الحالة</h3>
        <div className="space-y-2">
          {Object.entries(statusCounts).map(([status, count]) => (
            <div key={status} className="flex items-center justify-between">
              <span>{status}</span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-32 rounded-full bg-secondary">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{ width: `${(count / totalServers) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-mono">{count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <h3 className="mb-4 text-lg font-semibold">السيرفرات حسب شهر الإنشاء</h3>
        <div className="space-y-2">
          {Object.entries(monthlyData).map(([month, count]) => (
            <div key={month} className="flex items-center justify-between">
              <span>{month}</span>
              <span className="font-mono">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}