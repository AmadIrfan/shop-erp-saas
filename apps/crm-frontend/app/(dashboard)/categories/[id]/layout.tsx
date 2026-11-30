import * as React from "react";

export const dynamic = "force-dynamic";

export default async function CateDetailgoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
 
  return <div className="w-full">{children}</div>;
}

