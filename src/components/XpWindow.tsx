import { ReactNode } from "react";
import { cn } from "@/lib/cn";

type XpWindowProps = {
  title: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  status?: string;
  tone?: "default" | "warning";
  actions?: ReactNode;
};

export function XpWindow({ title, children, className, bodyClassName, status, tone = "default", actions }: XpWindowProps) {
  return (
    <section className={cn("xp-window", tone === "warning" && "xp-window-warning", className)}>
      <div className={cn("xp-titlebar", tone === "warning" && "xp-titlebar-warning")}>
        <div className="xp-titlebar-title">{title}</div>
        <div className="flex items-center gap-2">
          {actions}
          <div className="xp-window-buttons" aria-hidden="true">
            <span className="xp-window-button">_</span>
            <span className="xp-window-button">□</span>
            <span className="xp-window-button">×</span>
          </div>
        </div>
      </div>
      <div className={cn("xp-window-body", bodyClassName)}>{children}</div>
      {status ? <div className="xp-status-bar">{status}</div> : null}
    </section>
  );
}
