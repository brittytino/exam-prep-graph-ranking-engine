export function useAdminAnnouncements() {
  return {
    data: { announcements: [], summaryData: [] },
    isLoading: false,
    error: null,
  };
}
