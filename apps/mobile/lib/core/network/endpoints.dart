/// Centralized API route definitions mirroring the Fastify `/api/v1` surface.
///
/// Keeping every path in one place avoids typos across repositories and makes
/// the client resilient to backend route changes.
class Endpoints {
  const Endpoints._();

  static const String base = '/api/v1';

  // Auth
  static const String login = '$base/auth/login';
  static const String register = '$base/auth/register';
  static const String refresh = '$base/auth/refresh';
  static const String logout = '$base/auth/logout';
  static const String me = '$base/auth/me';

  // Organizations
  static const String organizations = '$base/organizations';
  static String organization(String id) => '$base/organizations/$id';

  // CRM
  static const String customers = '$base/crm/customers';
  static String customer(String id) => '$base/crm/customers/$id';
  static const String leads = '$base/crm/leads';
  static String lead(String id) => '$base/crm/leads/$id';
  static const String deals = '$base/crm/deals';
  static const String pipelines = '$base/crm/pipelines';

  // HRM
  static const String employees = '$base/hrm/employees';
  static String employee(String id) => '$base/hrm/employees/$id';
  static const String leaveRequests = '$base/hrm/leave';
  static String leaveRequest(String id) => '$base/hrm/leave/$id';
  static const String reviews = '$base/hrm/reviews';

  // Projects
  static const String projects = '$base/projects';
  static String project(String id) => '$base/projects/$id';
  static String projectTasks(String id) => '$base/projects/$id/tasks';

  // Education
  static const String courses = '$base/education/courses';
  static String course(String id) => '$base/education/courses/$id';
  static const String enrollments = '$base/education/enrollments';

  // AI
  static const String aiConversations = '$base/ai/conversations';
  static String aiConversation(String id) => '$base/ai/conversations/$id';
  static String aiMessages(String id) => '$base/ai/conversations/$id/messages';

  // Analytics
  static const String analyticsOverview = '$base/analytics/overview';
  static const String analyticsRevenue = '$base/analytics/revenue';
  static const String dashboards = '$base/analytics/dashboards';

  // Billing
  static const String billingSummary = '$base/billing/summary';
  static const String invoices = '$base/billing/invoices';
  static const String subscriptions = '$base/billing/subscriptions';

  // Common
  static const String notifications = '$base/notifications';
  static String notificationRead(String id) => '$base/notifications/$id/read';
  static const String notificationsReadAll = '$base/notifications/read-all';
  static const String search = '$base/search';
  static const String files = '$base/files';
  static const String calendarEvents = '$base/calendar/events';
}
