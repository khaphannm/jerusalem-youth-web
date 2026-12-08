import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Header } from "@/components/layout/header";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import type { NavigationItem } from "@/lib/cms/domain";

const { navigationMock } = vi.hoisted(() => ({
  navigationMock: vi.fn(),
}));

vi.mock("@/lib/cms", () => ({
  getCmsClient: () => ({ navigation: navigationMock }),
}));

const navigationItems = [
  { label: "About", url: "/about", openInNewTab: false },
  {
    label: "Partner",
    url: "https://partner.example.test",
    openInNewTab: true,
  },
] satisfies readonly NavigationItem[];

describe("Header", () => {
  beforeEach(() => {
    navigationMock.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders CMS-driven desktop and mobile navigation", async () => {
    navigationMock.mockResolvedValue({
      primaryItems: navigationItems,
      utilityItems: [],
      footerItems: [],
    });

    render(await Header());

    expect(screen.getByRole("link", { name: "Jerusalem Youth" })).toHaveAttribute(
      "href",
      "/",
    );

    const desktopNavigation = screen.getByRole("navigation", {
      name: "Primary navigation",
    });

    expect(
      within(desktopNavigation).getByRole("link", { name: "About" }),
    ).toHaveAttribute("href", "/about");
    expect(
      within(desktopNavigation).getByRole("link", { name: "Partner" }),
    ).toMatchObject({
      rel: "noopener noreferrer",
      target: "_blank",
    });
    expect(screen.getByRole("group")).not.toHaveAttribute("open");
  });

  it("keeps a usable brand link when CMS navigation is unavailable", async () => {
    navigationMock.mockRejectedValue(new Error("CMS offline"));
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    render(await Header());

    expect(screen.getByRole("link", { name: "Jerusalem Youth" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(
      screen.queryByRole("navigation", { name: "Primary navigation" }),
    ).not.toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalledWith(
      "Header navigation could not be loaded: CMS offline",
    );
  });
});

describe("MobileNavigation", () => {
  it("exposes menu state and supports Escape and link activation", () => {
    render(<MobileNavigation items={navigationItems} />);

    const menu = screen.getByRole("group");
    const menuLabel = within(menu).getByText("Menu");

    expect(menu).not.toHaveAttribute("open");

    fireEvent.click(menuLabel);
    expect(menu).toHaveAttribute("open");

    const aboutLink = screen.getByRole("link", { name: "About" });
    aboutLink.focus();
    fireEvent.keyDown(document, { key: "Escape" });

    expect(menu.querySelector("summary")).toHaveFocus();
    expect(menu).not.toHaveAttribute("open");

    fireEvent.click(menuLabel);
    aboutLink.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(aboutLink);

    expect(menu).not.toHaveAttribute("open");
  });
});
