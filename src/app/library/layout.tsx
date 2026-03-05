import { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Library - Punjab Vidhan Sabha Debates',
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  return <div>{children}</div>;
};

export default Layout;
