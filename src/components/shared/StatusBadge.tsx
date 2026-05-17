import React from 'react';
import { BranchStatus } from '../../types';
import { STATUS_CONFIG } from '../../lib/utils/constants';

interface StatusBadgeProps {
  status: BranchStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all ${config.bgClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
      <span>{config.labelAr}</span>
    </span>
  );
}
