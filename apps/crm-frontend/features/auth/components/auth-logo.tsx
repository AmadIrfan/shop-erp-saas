import * as React from "react";
import Link from "next/link";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ROUTES } from "@/lib/routes";

export function AuthLogo() {
  return (
    <Link
      href={ROUTES.LOGIN}
      className="inline-flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-2 py-1 select-none"
      aria-label="Shop POS Home"
    >
      <div className="h-10 w-10 rounded-md bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
        <GoogleIcon name="point_of_sale" className="text-2xl" />
      </div>
      <div className="flex flex-col text-left">
        <span className="text-xl font-bold tracking-tight text-foreground leading-none">
          Shop <span className="text-primary">POS</span>
        </span>
        <span className="text-[10px] text-muted-foreground uppercase tracking-widest mt-0.5">
          Retail Terminal
        </span>
      </div>
    </Link>
  );
}

