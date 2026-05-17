import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { X, LayoutDashboard, PlusCircle, Search, Compass, Power } from 'lucide-react';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  if (!isOpen) return null;

  const handleLogout = () => {
    // Clear cookies & localStorage
    document.cookie = 'branch_hub_auth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    if (typeof window !== 'undefined') {
      localStorage.removeItem('branch_hub_auth');
    }
    onClose(); // Close mobile nav drawer
    router.push('/login');
  };

  const menuItems = [
    {
      name: 'لوحة التحكم الرئيسية',
      path: '/dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      name: 'إضافة فرع جديد',
      path: '/input',
      icon: <PlusCircle className="w-5 h-5" />,
    },
    {
      name: 'محرك البحث والمطابقة',
      path: '/search',
      icon: <Search className="w-5 h-5" />,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden bg-black/60 backdrop-blur-sm animate-fadeIn">
      {/* Background click handler */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer */}
      <div className="relative flex flex-col w-72 bg-zinc-950 text-white h-full pr-0 shadow-2xl animate-slideInLeft">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-900">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-500" />
            <span className="font-extrabold text-sm tracking-wider">Branch Hub</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-zinc-950 text-zinc-400 hover:text-white rounded-xl transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Menu items */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.path || (item.path === '/dashboard' && pathname === '/');
            
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all group ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="px-4 pb-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold text-zinc-400 hover:text-rose-450 hover:bg-zinc-900 transition-all interactive-action cursor-pointer text-right bg-transparent border-0 outline-none"
          >
            <Power className="w-5 h-5 text-zinc-500" />
            <span>تسجيل الخروج</span>
          </button>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-zinc-900 text-center">
          <p className="text-[10px] text-zinc-500 font-semibold">
            جميع الحقوق محفوظة © {new Date().getFullYear()}
          </p>
        </div>

      </div>
    </div>
  );
}
