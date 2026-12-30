import * as React from "react";
import { cn } from "@/lib/utils";

interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
  /**
   * "rtl" for the pages written in Darija: Arabic in a left-to-right box
   * puts the full stop on the wrong side and scrambles any sentence that
   * mixes in a Latin word.
   */
  dir?: "rtl" | "ltr";
}

export function PageContainer({ children, className, dir }: PageContainerProps) {
  return (
    <div
      dir={dir}
      className={cn(
        "flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6",
        className
      )}
    >
      {children}
    </div>
  );
}
