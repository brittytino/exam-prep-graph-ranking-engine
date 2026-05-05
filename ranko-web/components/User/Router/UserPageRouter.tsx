'use client';

import React from 'react';
import { UserDashboard } from '../Pages/UserDashboard';
import { LearnScreen } from '../Pages/LearnScreen';
import { MaterialsScreen } from '../Pages/MaterialsScreen';
import { TestsScreen } from '../Pages/TestsScreen';
import { AnalyticsScreen } from '../Pages/AnalyticsScreen';
import { LeaderboardScreen } from '../Pages/LeaderboardScreen';
import { MyProgressScreen } from '../Pages/MyProgressScreen';
import { PaymentsScreen } from '../Pages/PaymentsScreen';
import { BookmarksScreen } from '../Pages/BookmarksScreen';
import { DownloadsScreen } from '../Pages/DownloadsScreen';
import { SettingsScreen } from '../Pages/SettingsScreen';
import { HelpSupportScreen } from '../Pages/HelpSupportScreen';

interface UserPageRouterProps {
  activeTab: string;
}

export function UserPageRouter({ activeTab }: UserPageRouterProps) {
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <UserDashboard />;
      case 'learn':
        return <LearnScreen />;
      case 'materials':
        return <MaterialsScreen />;
      case 'tests':
        return <TestsScreen />;
      case 'analytics':
        return <AnalyticsScreen />;
      case 'leaderboard':
        return <LeaderboardScreen />;
      case 'progress':
        return <MyProgressScreen />;
      case 'payments':
        return <PaymentsScreen />;
      case 'bookmarks':
        return <BookmarksScreen />;
      case 'downloads':
        return <DownloadsScreen />;
      case 'settings':
        return <SettingsScreen />;
      case 'help':
        return <HelpSupportScreen />;
      default:
        return <UserDashboard />;
    }
  };

  return (
    <div className="w-full h-full" style={{ zoom: 0.9 }}>
      {renderContent()}
    </div>
  );
}
