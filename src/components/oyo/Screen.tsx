import type { ReactNode } from "react";

import { BottomNav, type NavTab } from "./BottomNav";

/** Phone screen frame: fixed header, scrolling body, optional sticky footer, bottom nav. */
export function Screen(props: {
  header: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  activeTab: NavTab;
}) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <div className="shrink-0">{props.header}</div>
      <main className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pb-6">{props.children}</main>
      {props.footer ? (
        <div className="no-print shrink-0 space-y-2 px-4 pb-2 pt-2">{props.footer}</div>
      ) : null}
      <BottomNav active={props.activeTab} />
    </div>
  );
}
