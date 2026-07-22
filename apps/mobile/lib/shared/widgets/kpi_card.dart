import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';

/// Compact KPI tile used on dashboard and analytics screens.
class KpiCard extends StatelessWidget {
  const KpiCard({
    super.key,
    required this.label,
    required this.value,
    this.delta,
    this.trend = 'flat',
    this.icon,
  });

  final String label;
  final String value;
  final String? delta;
  final String trend;
  final IconData? icon;

  Color get _trendColor {
    switch (trend) {
      case 'up':
        return const Color(0xFF34D399);
      case 'down':
        return const Color(0xFFF87171);
      default:
        return Colors.grey;
    }
  }

  IconData get _trendIcon {
    switch (trend) {
      case 'up':
        return Icons.trending_up;
      case 'down':
        return Icons.trending_down;
      default:
        return Icons.trending_flat;
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: theme.dividerColor.withValues(alpha: 0.6)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              if (icon != null) ...[
                Icon(icon, size: 16, color: AppTheme.teal),
                const SizedBox(width: 6),
              ],
              Expanded(
                child: Text(
                  label,
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onSurface.withValues(alpha: 0.65),
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            value,
            style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w600),
          ),
          if (delta != null) ...[
            const SizedBox(height: 6),
            Row(
              children: [
                Icon(_trendIcon, size: 14, color: _trendColor),
                const SizedBox(width: 4),
                Text(
                  delta!,
                  style: theme.textTheme.labelSmall?.copyWith(color: _trendColor),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}
