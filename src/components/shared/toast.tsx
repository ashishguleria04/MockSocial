"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, Info } from "lucide-react";

type ToastType = "success" | "error" | "info" | "warning";

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface Toast {
  id: string;
  message: string;
  type: ToastType;
  action?: ToastAction;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType, action?: ToastAction) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

const ICONS = {
  success: <Check className="size-4" strokeWidth={2.5} />,
  error: <AlertCircle className="size-4" />,
  warning: <AlertCircle className="size-4" />,
  info: <Info className="size-4" />,
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "info", action?: ToastAction) => {
      const id = crypto.randomUUID();
      // Two at most, so quick repeated actions never build a tower
      setToasts((prev) => [...prev.slice(-1), { id, message, type, action }]);
      // Anything the user can act on, or needs to read, stays longer
      setTimeout(() => removeToast(id), action || type === "error" ? 7000 : 3000);
    },
    [removeToast],
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 top-36 z-[100] flex flex-col items-center gap-2 lg:bottom-6 lg:left-auto lg:right-6 lg:top-auto lg:items-end"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 500, damping: 36 }}
              className="pointer-events-auto flex min-h-11 max-w-full items-center gap-2.5 rounded-2xl bg-foreground py-1.5 pl-4 pr-1.5 text-sm font-medium text-background shadow-pop"
            >
              <span className={toast.type === "error" ? "text-primary dark:text-destructive" : "opacity-70"}>
                {ICONS[toast.type]}
              </span>
              <span className="py-1 pr-2.5">{toast.message}</span>
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onClick();
                    removeToast(toast.id);
                  }}
                  className="h-8 shrink-0 rounded-[0.625rem] bg-background/15 px-3 font-semibold transition-colors hover:bg-background/25"
                >
                  {toast.action.label}
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
