import { showToast } from "nextjs-toast-notify";

type ToastType = "success" | "error" | "warning" | "info";

const baseConfig = {
  position: "top-right" as const,
  duration: 4000,
  progress: true,
  sound: true,
  transition: "swingInverted" as const,
};

export function appToast(type: ToastType, message: unknown) {
  // Convert any type to string safely
  let messageStr = "";
  
  if (typeof message === "string") {
    messageStr = message;
  } else if (message instanceof Error) {
    messageStr = message.message;
  } else if (typeof message === "object" && message !== null) {
    messageStr = JSON.stringify(message);
  } else {
    messageStr = String(message || "");
  }
  
  showToast[type](messageStr, baseConfig);
}
