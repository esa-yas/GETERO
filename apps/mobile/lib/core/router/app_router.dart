import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../features/auth/login_screen.dart';
import '../../features/dashboard/dashboard_screen.dart';
import '../../features/crm/crm_screen.dart';
import '../../features/crm/customer_detail_screen.dart';
import '../../features/hr/hr_screen.dart';
import '../../features/projects/projects_screen.dart';
import '../../features/projects/project_detail_screen.dart';
import '../../features/education/education_screen.dart';
import '../../features/ai/ai_assistant_screen.dart';
import '../../features/analytics/analytics_screen.dart';
import '../../features/billing/billing_screen.dart';
import '../../features/notifications/notifications_screen.dart';
import '../../features/search/search_screen.dart';
import '../../features/more/more_screen.dart';
import '../auth/auth_provider.dart';

final appRouterProvider = Provider<GoRouter>((ref) {
  final auth = ref.watch(authStateProvider);

  return GoRouter(
    initialLocation: '/login',
    refreshListenable: auth,
    redirect: (context, state) {
      final loggedIn = auth.isAuthenticated;
      final loggingIn = state.matchedLocation == '/login';
      if (!loggedIn && !loggingIn) return '/login';
      if (loggedIn && loggingIn) return '/';
      return null;
    },
    routes: [
      GoRoute(path: '/login', builder: (_, __) => const LoginScreen()),
      ShellRoute(
        builder: (context, state, child) => AppShell(child: child),
        routes: [
          GoRoute(path: '/', builder: (_, __) => const DashboardScreen()),
          GoRoute(path: '/crm', builder: (_, __) => const CrmScreen()),
          GoRoute(
            path: '/crm/customers/:id',
            builder: (_, state) => CustomerDetailScreen(
              customerId: state.pathParameters['id'],
            ),
          ),
          GoRoute(path: '/hr', builder: (_, __) => const HrScreen()),
          GoRoute(path: '/projects', builder: (_, __) => const ProjectsScreen()),
          GoRoute(
            path: '/projects/:id',
            builder: (_, state) => ProjectDetailScreen(
              projectId: state.pathParameters['id'],
            ),
          ),
          GoRoute(path: '/education', builder: (_, __) => const EducationScreen()),
          GoRoute(path: '/ai', builder: (_, __) => const AiAssistantScreen()),
          GoRoute(path: '/more', builder: (_, __) => const MoreScreen()),
          GoRoute(path: '/billing', builder: (_, __) => const BillingScreen()),
          GoRoute(path: '/notifications', builder: (_, __) => const NotificationsScreen()),
          GoRoute(path: '/search', builder: (_, __) => const SearchScreen()),
          GoRoute(path: '/analytics', builder: (_, __) => const AnalyticsScreen()),
        ],
      ),
    ],
  );
});

class AppShell extends StatelessWidget {
  const AppShell({super.key, required this.child});
  final Widget child;

  static const _destinations = [
    (path: '/', label: 'Home', icon: Icons.home_outlined),
    (path: '/crm', label: 'CRM', icon: Icons.people_outline),
    (path: '/hr', label: 'HR', icon: Icons.badge_outlined),
    (path: '/projects', label: 'Projects', icon: Icons.view_kanban_outlined),
    (path: '/education', label: 'Learn', icon: Icons.school_outlined),
    (path: '/ai', label: 'AI', icon: Icons.auto_awesome_outlined),
    (path: '/more', label: 'More', icon: Icons.menu_outlined),
  ];

  static const _morePaths = {
    '/more',
    '/billing',
    '/notifications',
    '/search',
    '/analytics',
  };

  static int _selectedIndex(String location) {
    if (_morePaths.contains(location)) {
      return _destinations.indexWhere((d) => d.path == '/more');
    }
    final index = _destinations.indexWhere((d) => d.path == location);
    return index >= 0 ? index : 0;
  }

  @override
  Widget build(BuildContext context) {
    final location = GoRouterState.of(context).matchedLocation;
    final index = _selectedIndex(location);

    return Scaffold(
      body: child,
      bottomNavigationBar: NavigationBar(
        selectedIndex: index,
        onDestinationSelected: (i) => context.go(_destinations[i].path),
        destinations: [
          for (final d in _destinations)
            NavigationDestination(icon: Icon(d.icon), label: d.label),
        ],
      ),
    );
  }
}
