import { ButtonHTMLAttributes, ReactElement, ReactNode, cloneElement, isValidElement } from "react";
import { cn } from "@/lib/cn";

type XpButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  active?: boolean;
  asChild?: boolean;
  children: ReactNode;
  variant?: "default" | "primary";
};

export function XpButton({ active, asChild, children, className, variant = "default", type, ...props }: XpButtonProps) {
  const classes = cn("xp-button", active && "xp-button-active", variant === "primary" && "xp-button-primary", className);

  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ className?: string }>;
    return cloneElement(child, {
      className: cn(classes, child.props.className),
    });
  }

  return (
    <button className={classes} type={type ?? "button"} {...props}>
      {children}
    </button>
  );
}
