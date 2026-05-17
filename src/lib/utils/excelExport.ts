import * as XLSX from 'xlsx';
import { Branch } from '../../types';
import { formatDate } from './formatters';

/**
 * Exports branch data into a beautifully formatted Excel file with Arabic headers.
 */
export function exportBranchesToExcel(branches: Branch[]) {
  const sheetData = branches.map((b, idx) => ({
    '#': idx + 1,
    'اسم الفرع بالعربية': b.arabic_name,
    'اسم الفرع بالإنجليزية': b.english_name,
    'رقم الفرع الإداري': b.branch_number,
    'العلامة التجارية': b.brands?.name || '-',
    'المنطقة الجغرافية': b.regions?.name || '-',
    'رمز المنطقة': b.regions?.area_code || '-',
    'اسم الطابعة الكبيرة': b.assets?.big_printer_name || '-',
    'اسم الطابعة الصغيرة': b.assets?.small_printer_name || '-',
    'الرقم التسلسلي للأصول': b.assets?.serial_number || '-',
    'الرقم الضريبي (VAT)': b.tax_number || '-',
    'العنوان': b.street ? `${b.street}، ${b.city || ''}` : '-',
    'حالة الفرع': b.status === 'opened' ? 'مفتوح' : b.status === 'pending' ? 'معلق' : 'مغلق',
    'تاريخ الإنشاء': formatDate(b.created_at),
    'تاريخ الإغلاق والأرشفة': b.closed_at ? formatDate(b.closed_at) : '-',
  }));

  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(sheetData);
  
  // Set sheet direction to RTL for Arabic presentation
  worksheet['!dir'] = 'rtl';

  // Adjust column widths automatically
  const maxLengths = Object.keys(sheetData[0] || {}).map(key => {
    let maxLen = key.length;
    sheetData.forEach(row => {
      const val = row[key as keyof typeof row];
      const valStr = val ? String(val) : '';
      if (valStr.length > maxLen) {
        maxLen = valStr.length;
      }
    });
    return { wch: Math.max(maxLen + 4, 12) };
  });
  worksheet['!cols'] = maxLengths;

  // Create workbook and append sheet
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'تقرير الفروع والأصول');

  // Write and download
  const dateStr = new Date().toISOString().split('T')[0];
  XLSX.writeFile(workbook, `تقرير_الفروع_والأصول_${dateStr}.xlsx`);
}
