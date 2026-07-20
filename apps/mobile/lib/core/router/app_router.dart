import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../features/auth/login_screen.dart';
import '../../features/dashboard/dashboard_screen.dart';
import '../../features/crm/crm_screen.dart';
import '../../features/hr/hr_screen.dart';
import '../../features/projects/projects_screen.dart';
import '../../features/education/education_screen.dart';
import '../../features/ai/ai_assistant_screen.dart';
import '../../features/analytics/analytics_screen.dart';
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
          GoRoute(path: '/hr', builder: (_, __) => const HrScreen()),
          GoRoute(path: '/projects', builder: (_, __) => const ProjectsScreen()),
          GoRoute(path: '/education', builder: (_, __) => const EducationScreen()),
          GoRoute(path: '/ai', builder: (_, __) => const AiAssistantScreen()),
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
    (path: '/analytics', label: 'Analytics', icon: Icons.insights_outlined),
  ];

  @override
  Widget build(BuildContext context) {
    final location = GoRouterState.of(context).matchedLocation;
    final index = _destinations.indexWhere((d) => d.path == location).clamp(0, _destinations.length - 1);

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
