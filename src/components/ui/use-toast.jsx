// src/components/ui/use-toast.jsx
import { ToastContext } from "@/components/providers/toast-provider";
import { useContext } from "react";

export function useToast() {
  const context = useContext(ToastContext);

  if (context === undefined) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  return context;
}