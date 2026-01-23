import * as React from "react";
import CurrentYear from "../components/currentYear";

export default function AuthLayout({ children }: { children: React.ReactNode }) {

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-10 bg-gray-900 text-white">
        <div className="text-xl font-semibold">SWORD</div>

        <div className="space-y-3">
          <h1 className="text-4xl font-bold leading-tight">
            You name the service.
          </h1>
          <p className="text-white/70">
            We provide it. Clean stack, fast shipping.
          </p>
        </div>

        <p className="text-white/50 text-sm">
          © <CurrentYear /> SWORD
        </p>
      </div>

      <div className="flex items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
