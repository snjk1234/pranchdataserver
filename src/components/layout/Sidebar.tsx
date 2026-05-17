import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, PlusCircle, Search, HelpCircle, Power, Compass } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    // Clear cookie
    document.cookie = 'branch_hub_auth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    // Clear localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('branch_hub_auth');
    }
    // Redirect to login
    router.push('/login');
  };

  const menuItems = [
    {
      name: 'لوحة التحكم الرئيسية',
      path: '/dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      name: 'إضافة فرع جديد',
      path: '/input',
      icon: <PlusCircle className="w-4 h-4" />,
    },
    {
      name: 'محرك البحث والمطابقة',
      path: '/search',
      icon: <Search className="w-4 h-4" />,
    },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-zinc-950 text-zinc-100 border-l border-zinc-800 h-screen sticky top-0 shrink-0 shadow-sm relative z-20">
      
      {/* Brand Identity Header */}
      <div className="flex items-center gap-2.5 px-6 py-6 border-b border-zinc-900">
        <div className="p-2 bg-zinc-900 rounded-lg border border-zinc-800 text-zinc-200">
          <Compass className="w-4.5 h-4.5" />
        </div>
        <div className="flex flex-col text-right">
          <span className="font-bold text-sm tracking-wide text-zinc-100">
            Branch Hub
          </span>
          <span className="text-[10px] text-zinc-500 font-medium">نظام الاتصال والإدارة الإداري</span>
        </div>
      </div>

      {/* Navigation Options */}
      <nav className="flex-1 px-3 py-6 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.path || (item.path === '/dashboard' && pathname === '/');
          
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-bold transition-all interactive-action ${
                isActive
                  ? 'bg-zinc-900 text-white border border-zinc-800 font-extrabold shadow-sm'
                  : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-250 border border-transparent'
              }`}
            >
              <span className={isActive ? 'text-zinc-100' : 'text-zinc-500 group-hover:text-zinc-300'}>
                {item.icon}
              </span>
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-zinc-900 space-y-3">
        
        {/* Help Portal mock */}
        <div className="p-3 bg-zinc-900/30 rounded-xl border border-zinc-900 text-center">
          <HelpCircle className="w-4.5 h-4.5 text-zinc-400 mx-auto mb-1.5" />
          <h4 className="text-[11px] font-bold text-zinc-300">الدعم الفني والتوثيق</h4>
          <p className="text-[9px] text-zinc-500 mt-1">عرض دليل استخدام النظام</p>
        </div>

        {/* Exit link */}
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 px-4 py-3 rounded-lg text-xs font-bold text-zinc-400 hover:text-rose-450 hover:bg-zinc-900/50 transition-all interactive-action cursor-pointer text-right bg-transparent border-0 outline-none"
        >
          <Power className="w-4 h-4 text-zinc-500" />
          <span>تسجيل الخروج</span>
        </button>

      </div>

    </aside>
  );
}
