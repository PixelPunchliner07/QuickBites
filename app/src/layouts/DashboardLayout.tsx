import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  Utensils,
  ShoppingBag,
  BarChart3,
  Settings,
  Bike,
  Wallet,
  User,
  Users,
  Store,
  ClipboardList,
  Tags,
  LogOut,
  Menu,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

interface DashboardLayoutProps {
  role: 'restaurant' | 'rider' | 'admin';
}

const DashboardLayout = ({ role }: DashboardLayoutProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getNavigation = () => {
    switch (role) {
      case 'restaurant':
        return [
          { name: 'Dashboard', path: '/restaurant/dashboard', icon: LayoutDashboard },
          { name: 'Menu', path: '/restaurant/menu', icon: Utensils },
          { name: 'Orders', path: '/restaurant/orders', icon: ShoppingBag },
          { name: 'Analytics', path: '/restaurant/analytics', icon: BarChart3 },
          { name: 'Settings', path: '/restaurant/settings', icon: Settings },
        ];
      case 'rider':
        return [
          { name: 'Dashboard', path: '/rider/dashboard', icon: LayoutDashboard },
          { name: 'Deliveries', path: '/rider/deliveries', icon: Bike },
          { name: 'Earnings', path: '/rider/earnings', icon: Wallet },
          { name: 'Profile', path: '/rider/profile', icon: User },
        ];
      case 'admin':
        return [
          { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
          { name: 'Users', path: '/admin/users', icon: Users },
          { name: 'Restaurants', path: '/admin/restaurants', icon: Store },
          { name: 'Riders', path: '/admin/riders', icon: Bike },
          { name: 'Orders', path: '/admin/orders', icon: ClipboardList },
          { name: 'Categories', path: '/admin/categories', icon: Tags },
          { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
        ];
      default:
        return [];
    }
  };

  const navigation = getNavigation();

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6">
        <NavLink to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
            <Utensils className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">QuickBites</span>
        </NavLink>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navigation.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-orange-50 text-orange-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
            <User className="w-5 h-5 text-orange-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 capitalize">{role}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-gray-600 hover:text-red-600"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white border-r flex-col fixed h-full">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SidebarContent />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-10">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SidebarContent />
            </SheetContent>
          </Sheet>
          <span className="font-semibold capitalize">{role} Dashboard</span>
          <div className="w-10" />
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
