import { showToast } from "nextjs-toast-notify";

type ToastType = "success" | "error" | "warning" | "info";

const baseConfig = {
  position: "top-right" as const,
  duration: 4000,
  progress: true,
  sound: true,
  transition: "swingInverted" as const,
};

export function appToast(type: ToastType, message: string) {
  showToast[type](message, baseConfig);
}
