'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { Eye, EyeOff, Download, Plus, Pencil, Trash2, Search, X } from 'lucide-react';

// Using the new table: بيانات_سيرفر with column Passe
type ServerRow = {
  id: number;
  رقم_الفرع: string;
  اسم_الفرع_ar: string;
  اسم_الفرع_en: string;
  اسم_اليوزر: string;
  Passe: string;
  تاريخ_الانشاء: string;
  حالة_اليوزر: string;
};

type ServerInsert = Partial<ServerRow>;
type ServerUpdate = Partial<ServerRow> & { id: number };

const حالات_اليوزر = ['الافتتاح قريبا', 'يعمل', 'مغلق مؤقتا', 'مغلق نهائياً'];

const statusColors: Record<string, string> = {
  'يعمل': 'bg-green-100 text-green-800',
  'الافتتاح قريبا': 'bg-blue-100 text-blue-800',
  'مغلق مؤقتا': 'bg-yellow-100 text-yellow-800',
  'مغلق نهائياً': 'bg-red-100 text-red-800',
};

export default function ServersPage() {
  const supabase = createClient();
  const { toast } = useToast();

  const [servers, setServers] = useState<ServerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showPassword, setShowPassword] = useState<number | null>(null);
  const [solsModal, setSolsModal] = useState<{ open: boolean; serverId: number | null }>({ open: false, serverId: null });
  const [solsPassword, setSolsPassword] = useState('');
  const [formModal, setFormModal] = useState<{ open: boolean; mode: 'create' | 'edit'; data?: ServerRow }>({ open: false, mode: 'create' });
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; data?: ServerRow }>({ open: false });
  const [formData, setFormData] = useState<Partial<ServerInsert>>({});
  const [decryptedPasswords, setDecryptedPasswords] = useState<Record<number, string>>({});

  const fetchServers = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
.from('بيانات_سيرفر')
      .select('*')
      .order('id');

    if (error) {
      toast({ title: 'خطأ', description: error.message, variant: 'destructive' });
    } else {
      setServers(data || []);
    }
    setLoading(false);
  }, [supabase, toast]);

  useEffect(() => {
    fetchServers();
  }, [fetchServers]);

  const handleRevealPassword = async () => {
    if (solsPassword !== 'sols') {
      toast({ title: 'خطأ', description: 'كلمة المرور غير صحيحة', variant: 'destructive' });
      return;
    }

    const serverId = solsModal.serverId;
    if (!serverId) return;

    const server = servers.find(s => s.id === serverId);
    if (!server) return;

    try {
      // Show password directly (in production, decrypt first)
      setDecryptedPasswords(prev => ({ ...prev, [serverId]: server.Passe }));
      setShowPassword(serverId);
      setSolsModal({ open: false, serverId: null });
      setSolsPassword('');
    } catch (error) {
      toast({ title: 'خطأ', description: 'فشل في جلب الباسوورد', variant: 'destructive' });
    }
  };

  const handleSubmitForm = async () => {
    if (!formData.رقم_الفرع || !formData.اسم_الفرع_ar || !formData.اسم_الفرع_en || !formData.اسم_اليوزر || !formData.Passe || !formData.حالة_اليوزر) {
      toast({ title: 'خطأ', description: 'جميع الحقول مطلوبة', variant: 'destructive' });
      return;
    }

// Store password directly (in production, use encryption)
    const { error } = formModal.mode === 'create'
      ? await supabase.from('بيانات_سيرفر').insert(formData)
      : await supabase.from('بيانات_سيرفر').update(formData).eq('id', formModal.data!.id);

    if (error) {
      toast({ title: 'خطأ', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'نجاح', description: formModal.mode === 'create' ? 'تم إضافة السجل بنجاح' : 'تم تحديث السجل بنجاح' });
      setFormModal({ open: false, mode: 'create' });
      setFormData({});
      fetchServers();
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.data) return;

    const { error } = await supabase.from('بيانات_سيرفر').delete().eq('id', deleteModal.data.id);
    if (error) {
      toast({ title: 'خطأ', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'نجاح', description: 'تم حذف السجل بنجاح' });
      setDeleteModal({ open: false });
      fetchServers();
    }
  };

  const handleExportCSV = () => {
    const headers = ['رقم الفرع', 'اسم الفرع (AR)', 'اسم الفرع (EN)', 'اسم اليوزر', 'الباسوورد', 'تاريخ الإنشاء', 'الحالة'];
    const rows = filteredServers.map(s => [
      s.رقم_الفرع,
      s.اسم_الفرع_ar,
      s.اسم_الفرع_en,
      s.اسم_اليوزر,
      '••••••••',
      new Date(s.تاريخ_الانشاء).toLocaleDateString('ar-SA'),
      s.حالة_اليوزر,
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `servers_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredServers = servers.filter(s => {
    const matchesSearch = !search ||
      s.رقم_الفرع.toLowerCase().includes(search.toLowerCase()) ||
      s.اسم_الفرع_ar.includes(search) ||
      s.اسم_الفرع_en.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || s.حالة_اليوزر === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">بيانات السيرفرات</h2>
        <div className="flex gap-2">
          <Button onClick={() => { setFormModal({ open: true, mode: 'create' }); setFormData({}); }} className="gap-2">
            <Plus className="h-4 w-4" /> إضافة سيرفر
          </Button>
          <Button variant="outline" onClick={handleExportCSV} className="gap-2">
            <Download className="h-4 w-4" /> تصدير CSV
          </Button>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="بحث..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pr-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="rounded-md border bg-background px-3 py-2"
        >
          <option value="">الكل</option>
          {حالات_اليوزر.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
      ) : (
        <div className="rounded-lg border">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted">
                <th className="px-4 py-3 text-right">رقم الفرع</th>
                <th className="px-4 py-3 text-right">الاسم</th>
                <th className="px-4 py-3 text-right">اليوزر</th>
                <th className="px-4 py-3 text-right">الباسوورد</th>
                <th className="px-4 py-3 text-right">الحالة</th>
                <th className="px-4 py-3 text-right">التاريخ</th>
                <th className="px-4 py-3 text-right">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredServers.map(server => (
                <tr key={server.id} className="border-b">
                  <td className="px-4 py-3 font-mono text-sm">{server.رقم_الفرع}</td>
                  <td className="px-4 py-3">
                    <div>{server.اسم_الفرع_ar}</div>
                    <div className="text-xs text-muted-foreground">{server.اسم_الفرع_en}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-sm">{server.اسم_اليوزر}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono">
                        {showPassword === server.id ? decryptedPasswords[server.id] : '••••••••'}
                      </span>
                      <button
                        onClick={() => showPassword === server.id ? setShowPassword(null) : setSolsModal({ open: true, serverId: server.id })}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        {showPassword === server.id ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs ${statusColors[server.حالة_اليوزر]}`}>
                      {server.حالة_اليوزر}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {new Date(server.تاريخ_الانشاء).toLocaleDateString('ar-SA')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => { setFormModal({ open: true, mode: 'edit', data: server }); setFormData(server); }}
                        className="rounded p-1 hover:bg-accent"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteModal({ open: true, data: server })}
                        className="rounded p-1 hover:bg-accent text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredServers.length === 0 && (
            <div className="py-8 text-center text-muted-foreground">لا توجد سجلات</div>
          )}
        </div>
      )}

      <Dialog open={solsModal.open} onOpenChange={open => setSolsModal({ open, serverId: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>إظهار الباسوورد</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">أدخل كلمة مرور `sols` لإظهار الباسوورد</p>
            <Input
              type="password"
              placeholder="كلمة المرور sols"
              value={solsPassword}
              onChange={e => setSolsPassword(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSolsModal({ open: false, serverId: null })}>إلغاء</Button>
            <Button onClick={handleRevealPassword}>إظهار</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={formModal.open} onOpenChange={open => setFormModal({ open, mode: formModal.mode })}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{formModal.mode === 'create' ? 'إضافة سيرفر جديد' : 'تعديل بيانات السيرفر'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>رقم الفرع</Label>
                <Input
                  value={formData.رقم_الفرع || ''}
                  onChange={e => setFormData({ ...formData, رقم_الفرع: e.target.value })}
                  disabled={formModal.mode === 'edit'}
                />
              </div>
              <div className="space-y-2">
                <Label>الحالة</Label>
                <select
                  value={formData.حالة_اليوزر || ''}
                  onChange={e => setFormData({ ...formData, حالة_اليوزر: e.target.value as ServerInsert['حالة_اليوزر'] })}
                  className="w-full rounded-md border bg-background px-3 py-2"
                >
                  <option value="">اختر...</option>
                  {حالات_اليوزر.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>اسم الفرع (عربي)</Label>
              <Input
                value={formData.اسم_الفرع_ar || ''}
                onChange={e => setFormData({ ...formData, اسم_الفرع_ar: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>اسم الفرع (إنجليزي)</Label>
              <Input
                value={formData.اسم_الفرع_en || ''}
                onChange={e => setFormData({ ...formData, اسم_الفرع_en: e.target.value })}
                className="uppercase"
              />
            </div>
            <div className="space-y-2">
              <Label>اسم اليوزر</Label>
              <Input
                value={formData.اسم_اليوزر || ''}
                onChange={e => setFormData({ ...formData, اسم_اليوزر: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>الباسوورد {formModal.mode === 'edit' && '(اتركه فارغاً للإبقاء على الباسوورد الحالي)'}</Label>
<Input
                  type="text"
                  value={formData.Passe || ''}
                  onChange={e => setFormData({ ...formData, Passe: e.target.value })}
                  placeholder={formModal.mode === 'edit' ? '••••••••' : ''}
                />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormModal({ open: false, mode: 'create' })}>إلغاء</Button>
            <Button onClick={handleSubmitForm}>{formModal.mode === 'create' ? 'إضافة' : 'حفظ'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteModal.open} onOpenChange={open => setDeleteModal({ open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تأكيد الحذف</DialogTitle>
          </DialogHeader>
          <p>هل أنت متأكد من حذف سيرفر &quot;{deleteModal.data?.اسم_الفرع_ar}&quot;؟</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteModal({ open: false })}>إلغاء</Button>
            <Button variant="destructive" onClick={handleDelete}>حذف</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}