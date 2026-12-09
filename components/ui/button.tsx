import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-[transform,filter,background-color,box-shadow] duration-150 ease-out active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px]",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-[0_10px_30px_rgb(0_64_200/0.55)] hover:bg-primary/90",
        /** pílula brilhante (referência botões) */
        gloss: "btn-gloss hover:brightness-110",
        /** pílula de vidro escuro */
        glass: "glass text-snow hover:bg-white/10",
        light: "bg-snow text-abyss hover:bg-ice",
        outline: "border border-sky/45 bg-beam/15 text-sky hover:bg-beam/25",
        ghost: "hover:bg-white/10",
      },
      size: {
        default: "h-10 px-5",
        lg: "h-12 px-7 text-base",
        /** escala com o palco */
        xl: "h-[9cqmin] px-[4.6cqmin] text-[3.4cqmin] gap-[1.4cqmin] [&_svg]:size-[2.8cqmin] land:h-[7cqmin] land:px-[3.6cqmin] land:text-[2.2cqmin] land:[&_svg]:size-[2.2cqmin]",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
