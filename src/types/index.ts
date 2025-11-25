
// Matches 'event_summary' VIEW
export interface EventSummary {
  event_name: string | null;
  total_tickets_sold: number | null;
  total_comp_tickets: number | null;
  total_gross_value: number | null;
  average_ticket_price: number | null;
}

// Matches 'last_7_days_sales' VIEW
export interface Last7DaysSales {
  id: number | null;
  transaction_date: string | null; // date string
  sold_tickets: number | null;
  sold_gross_value: number | null;
  event_name: string | null;
  show_time: string | null;
}

// Matches 'subtotal_by_date_event' VIEW
export interface SubtotalByDateEvent {
  transaction_date: string | null;
  event_name: string | null;
  total_gross_value: number | null;
  total_tickets_sold: number | null;
}

// Matches 'shows' Table
export interface ShowDefinition {
  id?: number; // Optional: Database Primary Key often inferred or not exposed if show_id is PK
  show_id: string; // UUID Primary Key
  event_name: string;
  show_time: string;
  venue_name: string;
  venue_total_capacity: number;
  ticket_qty_available: number;
  // New Columns
  revenue_target?: number;
  ticket_target?: number;
  is_favorite?: boolean;
  is_archived?: boolean;
  last_archive_prompt?: string;
}

export interface ImportLog {
  id: number;
  file_name: string;
  row_count: number;
  status: string;
  imported_at: string;
}

export interface ShowPerformanceStats {
  show_time: string;
  total_sold: number;
  performance_count: number; // distinct dates
  total_capacity_over_run: number; // performance_count * venue_capacity
  occupancy_percent: number;
  average_sold_per_show: number;
}

export interface ChannelData {
  name: string;
  value: number;
}

// UPG-008: Price Band Analysis
export interface PriceBandMetric {
  name: string;
  revenue: number;
  tickets: number;
}

// UPG-007: Booking Lead Time
export interface BookingLeadTime {
  bucket: string; // e.g. "0 Days", "1-3 Days"
  tickets: number;
  order: number; // helper for sorting
}

// UPG-009: Hourly Heatmap
export interface HourlySalesMetric {
  hour: number; // 0-23
  tickets: number;
  revenue: number;
}

// UPG-011: Cumulative Pacing
export interface CumulativeMetric {
  date: string;
  dailyRevenue: number;
  cumulativeRevenue: number;
}

// New Metrics for Dashboard Expansion

export interface BasketSizeMetric {
  size: string; // "1 Ticket", "2 Tickets", "3 Tickets", "4+ Tickets"
  count: number;
}

export interface YieldScatterPoint {
  event_name: string;
  occupancy: number; // %
  atp: number; // £
  revenue: number; // Size of bubble
}

export interface WeeklyPacingMetric {
  dayIndex: number; // 0-6
  dayName: string; // Mon, Tue...
  currentWeekCumulative: number | null;
  previousWeekCumulative: number | null;
}

export interface SalesVelocityMetric {
  todaySold: number;
  avgDailySold: number; // 30-day moving average
  velocityPercent: number; // today / avg * 100
}

export interface ParetoMetric {
  eventName: string;
  cumulativeRevenuePercent: number;
  cumulativeEventsPercent: number;
}

// --- NEW VIEW INTERFACES ---

export interface ViewPriceBandSummary {
  price_band_name: string;
  transaction_count: number;
  total_tickets: number;
  total_revenue: number;
}

export interface ViewChannelSummary {
  channel_name: string;
  transaction_count: number;
  total_tickets: number;
  total_revenue: number;
}

export interface ViewHourlySales {
  hour_of_day: number;
  transaction_count: number;
  total_tickets: number;
  total_revenue: number;
}

export interface ViewDailySalesStats {
  transaction_date: string;
  daily_tickets: number;
  daily_revenue: number;
}

export interface ViewLeadTimeStats {
  days_in_advance: number;
  ticket_count: number;
}

export interface ViewBasketSizeStats {
  size_bucket: string;
  basket_count: number;
}

export interface ViewDayOfWeekStats {
  day_index: number;
  day_name: string;
  total_revenue: number;
  total_tickets: number;
}

export interface ViewShowTimeStats {
  show_time: string;
  total_revenue: number;
  total_tickets: number;
}

export interface ViewEventCapacityStats {
  event_name: string;
  total_event_capacity: number;
  total_performances: number;
}

// ---------------------------

export type DashboardTimeRange = '1d' | '7d' | '30d' | '90d' | 'all';

export interface DashboardData {
  summary: EventSummary[];
  recentSales: Last7DaysSales[];
  trends: SubtotalByDateEvent[];
  shows: ShowDefinition[];
  channels: ChannelData[];
  priceBands: PriceBandMetric[];
  leadTimes: BookingLeadTime[];
  hourlySales: HourlySalesMetric[];
  
  // New Data Points
  allEventNames: string[]; // Full list of known events for selector
  basketSizes: BasketSizeMetric[];
  yieldScatter: YieldScatterPoint[];
  weeklyPacing: WeeklyPacingMetric[];
  salesVelocity: SalesVelocityMetric;
  pareto: ParetoMetric[];
  
  metrics: {
    revenueChange: number; // percentage
    ticketsChange: number; // percentage
    globalOccupancy: number; // percentage
    occupancySold: number;
    occupancyCapacity: number;
  }
}

export interface EventDetailData {
  summary: EventSummary;
  salesHistory: SubtotalByDateEvent[];
  recentTransactions: Last7DaysSales[];
  shows: ShowDefinition[];
  stats: ShowPerformanceStats[];
  cumulative: CumulativeMetric[];
  // Added for Detailed PDF Reporting
  channels: ChannelData[];
  priceBands: PriceBandMetric[];
}

export enum FetchState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}