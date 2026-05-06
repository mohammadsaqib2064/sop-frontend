import { NavLink } from 'react-router-dom';
import { Menu, X, LayoutDashboard, Building2, FileText, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { isWorkerRole } from '../utils/permissions.js';

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const role = user?.role;
  const isWorker = isWorkerRole(role);

  // For employees: only show SOPs (no Dashboard, no Departments, no Users)
  // For GM/Boss: show Dashboard, Departments, SOPs (no Users)
  // For Admin: show all options including Users
  const navItems = isWorker
    ? [
        { to: '/sops', label: 'SOPs', icon: FileText },
      ]
    : role === 'admin'
    ? [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/departments', label: 'Departments', icon: Building2 },
        { to: '/sops', label: 'SOPs', icon: FileText },
        { to: '/users', label: 'Users', icon: Users },
      ]
    : [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/departments', label: 'Departments', icon: Building2 },
        { to: '/sops', label: 'SOPs', icon: FileText },
      ];

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/30 lg:hidden transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden={!open}
      />
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[85vw] max-w-72 bg-white border-r border-gray-200 shadow-card lg:translate-x-0 transform transition-transform ${open ? 'translate-x-0' : '-translate-x-full'} lg:w-64`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded bg-primary text-white grid place-items-center font-bold">B</div>
            <div>
              <div className="font-semibold text-primary">SOP Management</div>
            </div>
          </div>
          <button className="lg:hidden p-2 rounded hover:bg-gray-100" onClick={onClose} aria-label="Close sidebar">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="p-3 overflow-y-auto h-[calc(100vh-8.5rem)]">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 min-h-11 rounded-md mb-1 transition-colors ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-textDark hover:bg-gray-100'
                  }`
                }
                onClick={onClose}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="mt-auto p-4 text-xs text-gray-500">
          <div>Version 1.0</div>
          <div>© {new Date().getFullYear()} SOP Management</div>
        </div>
      </aside>
    </>
  );
}

