"use client";
import React from 'react';
import { useRouter } from 'next/navigation';
import { AuthPortal } from '../../components/AuthPortal';

export default function AuthPage() {
  const router = useRouter();

  const handleLoginSuccess = () => {
    router.push('/');
  };

  return <AuthPortal onLoginSuccess={handleLoginSuccess} />;
}
