import { Link, useLocation } from 'react-router-dom';

interface SidebarItem {
  icon: string;
  label: string;
  href: string;
}

interface SidebarProps {
  items: SidebarItem[];
  onLogout: () => void;
}

export default function Sidebar({ items, onLogout }: SidebarProps) {
  const location = useLocation();

  return (
    <aside className="w-64 bg-gray-900 text-white p-6 flex flex-col min-h-screen">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-3">
        <div className="text-2xl font-bold">G</div>
        <span className="text-sm font-medium">WhatsApp Gateway</span>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 space-y-2">
        {items.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-green-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Profile Section */}
      <div className="border-t border-gray-700 pt-4">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-300 hover:bg-gray-800 transition-colors"
        >
          <span className="text-lg">👤</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
