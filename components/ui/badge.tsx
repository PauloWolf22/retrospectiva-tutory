import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-[1.2cqmin] rounded-full px-[3.4cqmin] py-[1.6cqmin] text-[3.4cqmin] land:px-[2.6cqmin] land:py-[1.2cqmin] land:text-[2.2cqmin] font-semibold whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "btn-gloss text-primary-foreground shadow-[0_1.5cqmin_5cqmin_rgb(0_64_200/0.55)]",
        outline: "glass text-sky",
        gold: "border border-gold/60 bg-gold/15 text-gold-light",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";
  return <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
