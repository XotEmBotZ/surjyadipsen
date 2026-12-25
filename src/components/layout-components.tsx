import * as React from "react";
import { cn } from "@/lib/utils";

function Container({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full grow flex-col gap-12 px-6 py-12 md:max-w-9/10",
        className
      )}
      {...props}
    />
  );
}

function Section({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("flex w-full flex-col gap-6", className)}
      {...props}
    />
  );
}

export { Container, Section };
