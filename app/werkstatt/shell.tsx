import { ReactNode } from "react";

export function ChapterShellless({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-10 sm:px-6">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">Werkstatt</h1>
      <div className="flex flex-col gap-12">{children}</div>
    </div>
  );
}
