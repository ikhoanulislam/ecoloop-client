"use client";

import { forwardRef, useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";

interface PasswordInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput({ error, className, ...props }, ref) {
    const [visible, setVisible] = useState(false);

    return (
      <div>
        <div className="relative">
          <LockKeyhole
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            {...props}
            ref={ref}
            type={visible ? "text" : "password"}
            aria-invalid={Boolean(error)}
            className={`w-full rounded-xl border bg-white py-3.5 pl-12 pr-12 outline-none transition focus:border-green-700 focus:ring-4 focus:ring-green-100 ${
              error ? "border-red-400" : "border-slate-200"
            } ${className || ""}`}
          />

          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
          >
            {visible ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-2 text-xs text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  }
);

export default PasswordInput;
