
export interface IAnalyticsDateRange {
  startDate?: Date;
  endDate?: Date;
}

export interface IOverviewStats {
  totalUsers: number;
  totalListings: number;
  totalBookings: number;
  totalReports: number;
  pendingListings: number;
  pendingBookings: number;
  pendingReports: number;
  availableListings: number;
  bookedListings: number;
  rentedListings: number;
}

export interface IMonthlyStats {
  month: string;
  listings: number;
  bookings: number;
  users: number;
}

export interface IAnalyticsQuery {
  year?: number;
  startDate?: string;
  endDate?: string;
}
