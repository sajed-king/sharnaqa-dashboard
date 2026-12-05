import type { ComponentPropsWithoutRef } from "react";
import dashboardBackground from "../../assets/images/dashboard-background.png";

type PageBackgroundProps = ComponentPropsWithoutRef<"div">;

export function PageBackground({
  children,
  className = "",
  ...props
}: PageBackgroundProps) {
  return (
    <div
      {...props}
      className={[
        "relative isolate min-h-screen bg-page",
        className,
      ].join(" ")}
    >
      <div
        aria-hidden="true"
        className={[
          "pointer-events-none absolute inset-0",
          `bg-no-repeat bg-[length:100%_100%]  `,
        
        ].join(" ")}
      
      style={{
          backgroundImage: `url("${dashboardBackground}")`,
        }}
      />

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}