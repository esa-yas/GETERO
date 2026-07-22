import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/formatters.dart';

/// Circular avatar with initials fallback and optional network image.
class AvatarCircle extends StatelessWidget {
  const AvatarCircle({
    super.key,
    required this.name,
    this.imageUrl,
    this.size = 40,
    this.backgroundColor,
  });

  final String name;
  final String? imageUrl;
  final double size;
  final Color? backgroundColor;

  @override
  Widget build(BuildContext context) {
    final bg = backgroundColor ?? AppTheme.teal.withValues(alpha: 0.15);
    final initials = Formatters.initials(name);

    if (imageUrl != null && imageUrl!.isNotEmpty) {
      return ClipOval(
        child: CachedNetworkImage(
          imageUrl: imageUrl!,
          width: size,
          height: size,
          fit: BoxFit.cover,
          placeholder: (_, __) => _Initials(size: size, bg: bg, initials: initials),
          errorWidget: (_, __, ___) => _Initials(size: size, bg: bg, initials: initials),
        ),
      );
    }

    return _Initials(size: size, bg: bg, initials: initials);
  }
}

class _Initials extends StatelessWidget {
  const _Initials({
    required this.size,
    required this.bg,
    required this.initials,
  });

  final double size;
  final Color bg;
  final String initials;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: bg,
        shape: BoxShape.circle,
      ),
      alignment: Alignment.center,
      child: Text(
        initials,
        style: TextStyle(
          fontSize: size * 0.36,
          fontWeight: FontWeight.w600,
          color: AppTheme.teal,
        ),
      ),
    );
  }
}
