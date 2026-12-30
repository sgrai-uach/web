import React from 'react';
import AuthHeader from '@/components/layout/AuthHeader';
import AppFooter from '@/components/layout/AppFooter';
import styles from './AuthLayout.module.css';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={styles.authShell}>
      <AuthHeader />
      <div className={styles.authMain}>{children}</div>
      <AppFooter variant="public" />
    </div>
  );
}
