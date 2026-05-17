export const LOCAL_STORAGE_KEYS = {
  BRANCHES: 'branch_mgmt_branches_v2',
  BRANDS: 'branch_mgmt_brands_v2',
  REGIONS: 'branch_mgmt_regions_v2',
  THEME: 'branch_mgmt_theme',
};

export const STATUS_CONFIG = {
  pending: {
    labelAr: 'معلق (تحت المراجعة)',
    labelEn: 'Pending Review',
    bgClass: 'bg-amber-500/10 text-amber-500 border border-amber-500/20',
    dotClass: 'bg-amber-500 animate-pulse',
  },
  opened: {
    labelAr: 'مفتوح (نشط)',
    labelEn: 'Opened',
    bgClass: 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20',
    dotClass: 'bg-emerald-500',
  },
  closed: {
    labelAr: 'مغلق (إيقاف تشغيل)',
    labelEn: 'Closed',
    bgClass: 'bg-rose-500/10 text-rose-500 border border-rose-500/20',
    dotClass: 'bg-rose-500',
  },
};

export const CHART_COLORS = [
  '#6366f1', // Indigo
  '#06b6d4', // Cyan
  '#f59e0b', // Amber
  '#10b981', // Emerald
  '#ec4899', // Pink
  '#8b5cf6', // Violet
];
