import * as React from "react";
import { cn } from "./lib/cn.js";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Skeleton({ className, ...props }: SkeletonProps): React.ReactElement {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-[#E6EEEA]", className)}
      aria-hidden="true"
      {...props}
    />
  );
}
