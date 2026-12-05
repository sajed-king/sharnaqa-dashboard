import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import type { ComponentPropsWithoutRef } from "react";

import { TextField } from "./TextField";

type PasswordFieldProps = Omit<
  ComponentPropsWithoutRef<"input">,
  "type"
> & {
  label: string;
};

export function PasswordField({
  id,
  label,
  className = "",
  ...props
}: PasswordFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const [isVisible, setIsVisible] = useState(false);

  const Icon = isVisible ? EyeOff : Eye;

  return (
    <div className="relative">
      <TextField
        {...props}
        id={inputId}
        label={label}
        type={isVisible ? "text" : "password"}
        className={`pe-12 ${className}`}
      />

      <button
        type="button"
        aria-controls={inputId}
        aria-label={
          isVisible
            ? "إخفاء كلمة المرور"
            : "إظهار كلمة المرور"
        }
        onClick={() => {
          setIsVisible((current) => !current);
        }}
        className="absolute end-1 bottom-1 inline-flex size-9 items-center justify-center rounded-control text-muted hover:bg-surface-hover"
      >
        <Icon
          aria-hidden="true"
          size={19}
          strokeWidth={1.8}
        />
      </button>
    </div>
  );
}