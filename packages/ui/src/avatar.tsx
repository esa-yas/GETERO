import * as React from "react";
import { cn } from "./lib/cn.js";

export const Avatar = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("relative flex h-9 w-9 shrink-0 overflow-hidden rounded-full", className)}
      {...props}
    />
  ),
);
Avatar.displayName = "Avatar";

export interface AvatarImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  onImageError?: () => void;
}

export const AvatarImage = React.forwardRef<HTMLImageElement, AvatarImageProps>(
  ({ className, alt = "", onError, onImageError, ...props }, ref) => (
    <img
      ref={ref}
      alt={alt}
      className={cn("aspect-square h-full w-full object-cover", className)}
      onError={(event) => {
        onError?.(event);
        onImageError?.();
      }}
      {...props}
    />
  ),
);
AvatarImage.displayName = "AvatarImage";

export const AvatarFallback = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex h-full w-full items-center justify-center rounded-full bg-[#E6EEEA] text-xs font-medium text-[#0F3D2E]",
        className,
      )}
      {...props}
    />
  ),
);
AvatarFallback.displayName = "AvatarFallback";

export interface AvatarBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  fallback: string;
}

/** Convenience avatar with automatic fallback when the image fails to load. */
export function AvatarBlock({ src, alt, fallback, className, ...props }: AvatarBlockProps): React.ReactElement {
  const [showFallback, setShowFallback] = React.useState(!src);

  React.useEffect(() => {
    setShowFallback(!src);
  }, [src]);

  return (
    <Avatar className={className} {...props}>
      {!showFallback && src ? (
        <AvatarImage src={src} alt={alt ?? fallback} onImageError={() => setShowFallback(true)} />
      ) : (
        <AvatarFallback>{fallback}</AvatarFallback>
      )}
    </Avatar>
  );
}
