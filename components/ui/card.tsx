import * as React from "react";

import { cn } from "@/lib/utils";

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card" className={cn("glass rounded-[3.6cqmin] text-card-foreground land:rounded-[2.8cqmin]", className)} {...props} />;
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-header" className={cn("flex flex-col gap-[1cqmin]", className)} {...props} />;
}

function CardLabel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-label"
      className={cn("text-[2.1cqmin] font-medium uppercase tracking-[0.18em] text-muted-foreground", className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn(className)} {...props} />;
}

export { Card, CardHeader, CardLabel, CardContent };
