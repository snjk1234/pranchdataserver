import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export default function EmptyState({
  title = 'لا توجد بيانات متاحة',
  description = 'ابدأ بإضافة فروع جديدة لعرضها في هذه القائمة.',
  icon = <Inbox className="w-12 h-12 text-zinc-400 dark:text-zinc-600" />,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md rounded-2xl border border-zinc-100 dark:border-zinc-800/80">
      <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-full mb-4 ring-8 ring-zinc-50/50 dark:ring-zinc-800/20">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
        {title}
      </h3>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400 max-w-sm leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
