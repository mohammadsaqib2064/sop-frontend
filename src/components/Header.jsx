import { useState } from 'react';
import { LogOut, Menu, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { roleLabel } from '../utils/permissions.js';
import ConfirmationModal from './ConfirmationModal.jsx';

export default function Header({ onOpenSidebar }) {
  const { user, logout } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden p-2.5 rounded hover:bg-gray-100 shrink-0 min-h-11 min-w-11"
              onClick={onOpenSidebar}
              aria-label="Open sidebar"
            >
              <Menu className="h-6 w-6 text-primary" />
            </button>
            <div className="hidden sm:block min-w-0">
              <h1 className="text-base font-semibold text-primary truncate">SOP Management</h1>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-gray-200">
              <div className="h-8 w-8 rounded-full bg-primary text-white grid place-items-center shrink-0">
                <User className="h-4 w-4" />
              </div>
              <div className="text-sm min-w-0 max-w-[120px] sm:max-w-[200px] md:max-w-none">
                <div className="font-medium leading-4 truncate">{user?.name}</div>
                <div className="text-xs text-gray-500 truncate">{roleLabel(user?.role)}</div>
              </div>
              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-md border border-gray-200 text-sm font-medium text-primary hover:bg-gray-50 min-h-11"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <ConfirmationModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={logout}
        title="Logout"
        message="Are you sure you want to log out?"
        confirmText="Logout"
        cancelText="Cancel"
        type="warning"
      />
    </>
  );
}

