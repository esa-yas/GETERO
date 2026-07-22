import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';

/// Single selectable filter chip option.
class FilterChipOption {
  const FilterChipOption({
    required this.value,
    required this.label,
    this.icon,
    this.count,
  });

  final String value;
  final String label;
  final IconData? icon;
  final int? count;
}

/// Horizontal scrollable filter chips for list and tab screens.
class FilterChips extends StatelessWidget {
  const FilterChips({
    super.key,
    required this.options,
    required this.selected,
    required this.onSelected,
    this.padding = const EdgeInsets.symmetric(horizontal: 0),
    this.multiSelect = false,
    this.selectedValues,
    this.onMultiSelected,
  });

  final List<FilterChipOption> options;
  final String selected;
  final ValueChanged<String> onSelected;
  final EdgeInsetsGeometry padding;
  final bool multiSelect;
  final Set<String>? selectedValues;
  final ValueChanged<Set<String>>? onMultiSelected;

  bool _isSelected(FilterChipOption option) {
    if (multiSelect) {
      return selectedValues?.contains(option.value) ?? false;
    }
    return selected == option.value;
  }

  void _handleTap(FilterChipOption option) {
    if (multiSelect && onMultiSelected != null) {
      final next = Set<String>.from(selectedValues ?? {});
      if (next.contains(option.value)) {
        next.remove(option.value);
      } else {
        next.add(option.value);
      }
      onMultiSelected!(next);
      return;
    }
    onSelected(option.value);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: padding,
      child: Row(
        children: [
          for (var i = 0; i < options.length; i++) ...[
            if (i > 0) const SizedBox(width: 8),
            _FilterChipTile(
              option: options[i],
              selected: _isSelected(options[i]),
              onTap: () => _handleTap(options[i]),
              theme: theme,
            ),
          ],
        ],
      ),
    );
  }
}

class _FilterChipTile extends StatelessWidget {
  const _FilterChipTile({
    required this.option,
    required this.selected,
    required this.onTap,
    required this.theme,
  });

  final FilterChipOption option;
  final bool selected;
  final VoidCallback onTap;
  final ThemeData theme;

  @override
  Widget build(BuildContext context) {
    final label = option.count != null ? '${option.label} (${option.count})' : option.label;

    return Material(
      color: selected
          ? AppTheme.teal.withValues(alpha: 0.15)
          : theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.5),
      borderRadius: BorderRadius.circular(20),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(20),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(20),
            border: Border.all(
              color: selected
                  ? AppTheme.teal.withValues(alpha: 0.6)
                  : theme.dividerColor.withValues(alpha: 0.4),
            ),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (option.icon != null) ...[
                Icon(
                  option.icon,
                  size: 16,
                  color: selected ? AppTheme.teal : theme.colorScheme.onSurface.withValues(alpha: 0.6),
                ),
                const SizedBox(width: 6),
              ],
              Text(
                label,
                style: theme.textTheme.labelLarge?.copyWith(
                  color: selected ? AppTheme.teal : theme.colorScheme.onSurface.withValues(alpha: 0.8),
                  fontWeight: selected ? FontWeight.w600 : FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
