// src/app/(dashboard)/settings/layout.tsx
'use client';

import { SettingsLayout } from '@/components/settings/SettingsLayout';
import { useSession } from 'next-auth/react';

export default function SettingsLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();

  return (
    <SettingsLayout userRole={session?.user?.role as any}>
      {children}
    </SettingsLayout>
  );
}