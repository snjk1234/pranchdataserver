export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">لوحة التحكم</h2>
        <p className="text-muted-foreground">مرحباً بك في نظام إدارة بيانات السيرفرات</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border bg-card p-6">
          <div className="text-2xl font-bold">4</div>
          <div className="text-sm text-muted-foreground">إجمالي السيرفرات</div>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <div className="text-2xl font-bold">2</div>
          <div className="text-sm text-muted-foreground">سيرفرات تعمل</div>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <div className="text-2xl font-bold">1</div>
          <div className="text-sm text-muted-foreground">افتتاح قريب</div>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <div className="text-2xl font-bold">1</div>
          <div className="text-sm text-muted-foreground">مغلق مؤقتاً</div>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <h3 className="mb-4 text-lg font-semibold">إحصائيات سريعة</h3>
        <div className="text-muted-foreground">
          استخدم القائمة الجانبية للوصول إلى إدارة السيرفرات والتقارير.
        </div>
      </div>
    </div>
  );
}