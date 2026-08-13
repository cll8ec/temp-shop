import React from 'react';
import { User } from '../types';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export interface WithAdminGuardProps {
  user?: User | null;
  onRedirectToStore?: () => void;
}

/**
 * Higher-Order Component (HOC) 'withAdminGuard'
 * Wraps any component and enforces role-based access control (RBAC).
 * If the user is non-admin, it displays an Access Denied message and offers a store view redirect button.
 */
export function withAdminGuard<P extends object>(
  WrappedComponent: React.ComponentType<P>
) {
  const GuardedComponent: React.FC<P & WithAdminGuardProps> = (props) => {
    const { user, onRedirectToStore, ...restProps } = props;
    const isAdmin = Boolean(user && (user.role === 'admin' || user.is_admin === true));

    if (!isAdmin) {
      return (
        <div className="p-8 max-w-2xl mx-auto my-8 bg-white dark:bg-stone-800 rounded-3xl border border-red-200 dark:border-red-900 shadow-xl text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">
              Access Restricted — Admin Role Required
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md mx-auto">
              {user
                ? `Account "${user.name}" (${user.email}) holds role "${user.role || 'customer'}". Only administrators can view dashboard tabs.`
                : 'You are currently not logged in. Please log in with an Administrator account to view dashboard metrics.'}
            </p>
          </div>
          {onRedirectToStore && (
            <button
              onClick={onRedirectToStore}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-bold rounded-xl hover:bg-stone-800 transition-colors shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Storefront</span>
            </button>
          )}
        </div>
      );
    }

    return <WrappedComponent {...(restProps as P)} />;
  };

  GuardedComponent.displayName = `WithAdminGuard(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
  return GuardedComponent;
}
