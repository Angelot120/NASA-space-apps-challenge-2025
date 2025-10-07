'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useAuth from '@/hooks/useAuth';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
}

export default function AuthGuard({ children, requireAuth = true }: AuthGuardProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (requireAuth && !isAuthenticated) {
        router.replace('/signin');
      } else if (!requireAuth && isAuthenticated) {
        router.replace('/');
      }
    }
  }, [isAuthenticated, isLoading, requireAuth, router]);

  // Afficher un loader pendant la vérification
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  // Si l'authentification est requise et l'utilisateur n'est pas connecté, ne rien afficher
  if (requireAuth && !isAuthenticated) {
    return null;
  }

  // Si l'authentification n'est pas requise et l'utilisateur est connecté, ne rien afficher
  if (!requireAuth && isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}