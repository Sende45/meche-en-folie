
"use client";

import { useState } from "react";
import type { ComponentPropsWithoutRef } from "react";

import {
  Eye,
  EyeOff,
  LockKeyhole,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

type PasswordInputProps = Omit<
  ComponentPropsWithoutRef<"input">,
  "type"
>;

export function PasswordInput({
  className = "",
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative">

      <LockKeyhole
        size={19}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#52615a]"
      />

      <input
        {...props}
        type={visible ? "text" : "password"}
        className={`!pl-12 !pr-12 ${className}`}
      />

      <motion.button
        type="button"
        onClick={() => setVisible((value) => !value)}
        whileTap={
          reduceMotion ? undefined : { scale: 0.85 }
        }
        aria-label={
          visible
            ? "Masquer le mot de passe"
            : "Afficher le mot de passe"
        }
        className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[#52615a] transition-colors hover:text-brand"
      >
        {visible ? (
          <EyeOff size={20} />
        ) : (
          <Eye size={20} />
        )}
      </motion.button>

    </div>
  );
}
