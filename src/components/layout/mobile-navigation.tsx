"use client";

import { useEffect, useRef } from "react";

import { NavigationLink } from "@/components/layout/navigation-link";
import type { NavigationItem } from "@/lib/cms/domain";

type MobileNavigationProps = Readonly<{
  items: readonly NavigationItem[];
  locale?: "en" | "vi";
}>;

export function MobileNavigation({
  items,
  locale = "en",
}: MobileNavigationProps) {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const triggerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      const menu = menuRef.current;
      if (event.key === "Escape" && menu?.open) {
        menu.open = false;
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, []);

  const closeMenu = () => menuRef.current?.removeAttribute("open");

  // A tap can open the native disclosure before React hydrates it.
  return (
    <details className="group lg:hidden" ref={menuRef} suppressHydrationWarning>
      <summary
        className="inline-flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 rounded-small border bg-background px-3 py-2 font-label text-label font-semibold text-foreground transition-colors duration-fast ease-standard hover:bg-surface hover:text-primary motion-reduce:transition-none [&::-webkit-details-marker]:hidden"
        ref={triggerRef}
      >
        <span className="group-open:hidden">
          {locale === "vi" ? "Danh mục" : "Menu"}
        </span>
        <span className="hidden group-open:inline">
          {locale === "vi" ? "Đóng" : "Close"}
        </span>
        <svg
          aria-hidden="true"
          className="size-5"
          fill="none"
          viewBox="0 0 20 20"
        >
          <path
            className="group-open:hidden"
            d="M3 5h14M3 10h14M3 15h14"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2"
          />
          <path
            className="hidden group-open:inline"
            d="M4 4l12 12M16 4L4 16"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2"
          />
        </svg>
      </summary>

      <nav
        aria-label={
          locale === "vi" ? "Điều hướng trên điện thoại" : "Mobile navigation"
        }
        className="absolute inset-x-0 top-full border-b bg-background shadow-subtle"
      >
        <div className="mx-auto max-w-wide px-gutter py-3 sm:px-gutter-sm lg:px-gutter-lg">
          <ul className="flex flex-col gap-1">
            {items.map((item, index) => (
              <li key={`${item.label}-${item.url}-${index}`}>
                <NavigationLink
                  item={item}
                  locale={locale}
                  onClick={closeMenu}
                />
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </details>
  );
}
