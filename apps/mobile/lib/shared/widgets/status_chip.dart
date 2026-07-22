import 'package:flutter/material.dart';
import '../../core/utils/formatters.dart';

/// Colored status pill for CRM, HR, and project entities.
class StatusChip extends StatelessWidget {
  const StatusChip({super.key, required this.status});

  final String status;

  Color _bg(BuildContext context) {
    final s = status.toUpperCase();
    if (s.contains('ACTIVE') ||
        s.contains('WON') ||
        s.contains('APPROVED') ||
        s.contains('PAID') ||
        s.contains('SUCCEEDED') ||
        s.contains('COMPLETED')) {
      return const Color(0xFF064E3B);
    }
    if (s.contains('PENDING') ||
        s.contains('TRIAL') ||
        s.contains('QUALIFIED') ||
        s.contains('OPEN') ||
        s.contains('PROSPECT')) {
      return const Color(0xFF78350F);
    }
    if (s.contains('LOST') ||
        s.contains('REJECTED') ||
        s.contains('FAILED') ||
        s.contains('CHURN') ||
        s.contains('OVERDUE') ||
        s.contains('CANCEL')) {
      return const Color(0xFF7F1D1D);
    }
    return Theme.of(context).colorScheme.surfaceContainerHighest;
  }

  Color _fg() {
    final s = status.toUpperCase();
    if (s.contains('ACTIVE') ||
        s.contains('WON') ||
        s.contains('APPROVED') ||
        s.contains('PAID') ||
        s.contains('SUCCEEDED') ||
        s.contains('COMPLETED')) {
      return const Color(0xFF6EE7B7);
    }
    if (s.contains('PENDING') ||
        s.contains('TRIAL') ||
        s.contains('QUALIFIED') ||
        s.contains('OPEN') ||
        s.contains('PROSPECT')) {
      return const Color(0xFFFCD34D);
    }
    if (s.contains('LOST') ||
        s.contains('REJECTED') ||
        s.contains('FAILED') ||
        s.contains('CHURN') ||
        s.contains('OVERDUE') ||
        s.contains('CANCEL')) {
      return const Color(0xFFFCA5A5);
    }
    return Colors.white70;
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: _bg(context),
        borderRadius: BorderRadius.circular(6),
      ),
      child: Text(
        Formatters.titleCase(status),
        style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: _fg()),
      ),
    );
  }
}
