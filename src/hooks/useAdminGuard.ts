import { useEffect, useState, useCallback } from 'react';
import { User } from '../types';

export interface UseAdminGuardOptions {
  user: User | null;
  activeTab: 'store' | 'dashboard' | string;
  setActiveTab: (tab: 'store' | 'dashboard') => void;
  fallbackTab?: 'store' | 'dashboard';
  onUnauthorizedAccess?: (message: string) => void;
}

export interface UseAdminGuardReturn {
  isAdmin: boolean;
  isAccessDenied: boolean;
  warningMessage: string | null;
  clearWarning: () => void;
  verifyAdminAccess: () => boolean;
}

/**
 * Custom hook 'useAdminGuard' that verifies the current user's role.
 * Redirects non-admin users to the store view when they attempt to access dashboard tabs.
 */
export function useAdminGuard({
  user,
  activeTab,
  setActiveTab,
  fallbackTab = 'store',
  onUnauthorizedAccess
}: UseAdminGuardOptions): UseAdminGuardReturn {
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [isAccessDenied, setIsAccessDenied] = useState<boolean>(false);

  const isAdmin = Boolean(user && (user.role === 'admin' || user.is_admin === true));

  const verifyAdminAccess = useCallback(() => {
    if (activeTab === 'dashboard' && !isAdmin) {
      const msg = user
        ? `Access Denied (403): Account (${user.email}) has role "${user.role || 'customer'}". Admin privileges are required to access Dashboard tabs.`
        : 'Access Denied (401): Please log in as an Admin to access the merchant Dashboard.';
      
      setWarningMessage(msg);
      setIsAccessDenied(true);
      setActiveTab(fallbackTab);

      if (onUnauthorizedAccess) {
        onUnauthorizedAccess(msg);
      }
      return false;
    }
    return true;
  }, [activeTab, isAdmin, user, fallbackTab, setActiveTab, onUnauthorizedAccess]);

  useEffect(() => {
    verifyAdminAccess();
  }, [activeTab, isAdmin, verifyAdminAccess]);

  const clearWarning = useCallback(() => {
    setWarningMessage(null);
    setIsAccessDenied(false);
  }, []);

  return {
    isAdmin,
    isAccessDenied,
    warningMessage,
    clearWarning,
    verifyAdminAccess
  };
}
