'use client';

import React, { useState } from 'react';
import { UserLayout } from '../Navbar/UserLayout';
import { UserPageRouter } from './UserPageRouter';

export function UserConsole() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <UserLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      <UserPageRouter activeTab={activeTab} />
    </UserLayout>
  );
}
