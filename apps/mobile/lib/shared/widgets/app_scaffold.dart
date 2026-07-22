import 'package:flutter/material.dart';

/// Reusable scaffold with configurable app bar actions and optional bottom widget.
class AppScaffold extends StatelessWidget {
  const AppScaffold({
    super.key,
    required this.title,
    required this.body,
    this.actions = const [],
    this.leading,
    this.showBack = false,
    this.onBack,
    this.floatingActionButton,
    this.bottom,
    this.backgroundColor,
    this.centerTitle = false,
    this.padding,
  });

  final String title;
  final Widget body;
  final List<Widget> actions;
  final Widget? leading;
  final bool showBack;
  final VoidCallback? onBack;
  final Widget? floatingActionButton;
  final PreferredSizeWidget? bottom;
  final Color? backgroundColor;
  final bool centerTitle;
  final EdgeInsetsGeometry? padding;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    Widget? resolvedLeading = leading;
    if (showBack && leading == null) {
      resolvedLeading = IconButton(
        icon: const Icon(Icons.arrow_back),
        onPressed: onBack ?? () => Navigator.maybePop(context),
      );
    }

    final content = padding != null ? Padding(padding: padding!, child: body) : body;

    return Scaffold(
      backgroundColor: backgroundColor ?? theme.scaffoldBackgroundColor,
      appBar: AppBar(
        title: Text(
          title,
          style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w600),
        ),
        centerTitle: centerTitle,
        leading: resolvedLeading,
        automaticallyImplyLeading: !showBack && leading == null,
        actions: [
          ...actions,
          if (actions.isEmpty)
            const SizedBox(width: 8),
        ],
        bottom: bottom,
        elevation: 0,
        scrolledUnderElevation: 1,
      ),
      body: content,
      floatingActionButton: floatingActionButton,
    );
  }
}

/// Convenience wrapper for screens that need a search action in the app bar.
class SearchAppScaffold extends StatelessWidget {
  const SearchAppScaffold({
    super.key,
    required this.title,
    required this.body,
    this.onSearchTap,
    this.actions = const [],
    this.showBack = false,
    this.onBack,
    this.bottom,
    this.floatingActionButton,
  });

  final String title;
  final Widget body;
  final VoidCallback? onSearchTap;
  final List<Widget> actions;
  final bool showBack;
  final VoidCallback? onBack;
  final PreferredSizeWidget? bottom;
  final Widget? floatingActionButton;

  @override
  Widget build(BuildContext context) {
    return AppScaffold(
      title: title,
      showBack: showBack,
      onBack: onBack,
      bottom: bottom,
      floatingActionButton: floatingActionButton,
      actions: [
        IconButton(
          icon: const Icon(Icons.search),
          onPressed: onSearchTap,
          tooltip: 'Search',
        ),
        ...actions,
      ],
      body: body,
    );
  }
}

/// Sliver-friendly variant for nested scroll views.
class AppSliverAppBar extends StatelessWidget {
  const AppSliverAppBar({
    super.key,
    required this.title,
    this.actions = const [],
    this.showBack = false,
    this.onBack,
    this.expandedHeight = 120,
    this.flexibleSpace,
  });

  final String title;
  final List<Widget> actions;
  final bool showBack;
  final VoidCallback? onBack;
  final double expandedHeight;
  final Widget? flexibleSpace;

  @override
  Widget build(BuildContext context) {
    return SliverAppBar(
      expandedHeight: expandedHeight,
      pinned: true,
      leading: showBack
          ? IconButton(
              icon: const Icon(Icons.arrow_back),
              onPressed: onBack ?? () => Navigator.maybePop(context),
            )
          : null,
      actions: actions,
      flexibleSpace: flexibleSpace ??
          FlexibleSpaceBar(
            title: Text(title),
            centerTitle: false,
          ),
    );
  }
}
