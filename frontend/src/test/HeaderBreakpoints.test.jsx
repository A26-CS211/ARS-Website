import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import Header from "../components/layout/Header.jsx";
import { ThemeProvider } from "../contexts/ThemeContext.jsx";

vi.mock("../contexts/AuthContext.jsx", () => ({
  useAuth: () => ({ user: null, logout: vi.fn() }),
}));

function renderHeader() {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <Header />
      </ThemeProvider>
    </MemoryRouter>,
  );
}

/*
  jsdom cannot evaluate media queries, so these tests pin the class contract
  instead: every breakpoint where the inline nav is display:none must still
  render a menu button, otherwise the header loses its navigation entirely.
*/
describe("header breakpoints", () => {
  afterEach(cleanup);

  it("keeps the menu button available up to the xl nav breakpoint", () => {
    renderHeader();

    const inlineNav = screen.getByRole("navigation");
    const menuButton = screen.getByRole("button", { name: "Buka menu" });
    const menuGroup = menuButton.parentElement;

    // Inline nav shows from xl up, so the button has to cover 0 → xl.
    expect(inlineNav).toHaveClass("hidden", "xl:flex");
    expect(menuGroup).toHaveClass("xl:hidden");
    expect(menuGroup).not.toHaveClass("sm:hidden");
  });

  it("hides the menu group's theme toggle once the toolbar toggle shows", () => {
    renderHeader();

    const [toolbarToggle, menuToggle] = screen.getAllByRole("button", {
      name: "Aktifkan mode gelap",
    });

    expect(toolbarToggle.parentElement).toHaveClass("sm:flex");
    expect(menuToggle.parentElement).toHaveClass("sm:hidden");
  });
});
