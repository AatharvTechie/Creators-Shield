
'use client';

import * as React from 'react';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { DashboardHeader } from '@/components/layout/dashboard-header';
import { useRouter } from 'next/navigation';
import { AdminProfileProvider } from './profile-context';
import { InitialLoadProvider, useInitialLoad } from '@/context/InitialLoadContext';
import { DashboardSkeleton } from '@/components/skeletons/DashboardSkeleton';

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { isFirstLoad } = useInitialLoad();
  const [showPopup, setShowPopup] = React.useState(false);

  return (
    <>
      <DashboardSkeleton role="admin" loading={isFirstLoad} />
      <SidebarProvider>
        <AdminSidebar />
        <SidebarInset>
          <DashboardHeader title="Admin Dashboard" admin={true} />
          <main className="p-4 md:p-6 min-h-screen">
            {showPopup && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
                  <h2 className="text-xl font-bold mb-2">Access Denied</h2>
                  <p className="mb-4">You do not have access to become an admin.<br />We are redirecting you to the creator dashboard in 3 seconds.</p>
                </div>
              </div>
            )}
            <div className={`transition-opacity duration-700 ${isFirstLoad ? 'opacity-0' : 'opacity-100'}`}>
              {children}
            </div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminProfileProvider>
      <InitialLoadProvider>
        <AdminLayoutContent>{children}</AdminLayoutContent>
      </InitialLoadProvider>
    </AdminProfileProvider>
  );
}
