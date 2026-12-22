import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { GARAGE_CONTACT } from "@/features/landing/constants";
import { LandingPage } from "./LandingPage";

afterEach(cleanup);

describe("LandingPage", () => {
  it("nhúng bản đồ đúng tọa độ của xưởng", () => {
    render(<LandingPage />);
    const src = screen.getByTitle(/Bản đồ Google/).getAttribute("src") ?? "";
    expect(src).toContain(`q=${GARAGE_CONTACT.latitude},${GARAGE_CONTACT.longitude}`);
  });

  it("có nút gọi điện, chỉ đường và liên kết Google Maps của xưởng", () => {
    render(<LandingPage />);
    expect(screen.getByRole("link", { name: /^Gọi 0386/ })).toHaveAttribute("href", "tel:+84386829366");
    expect(screen.getByRole("link", { name: /Chỉ đường/ })).toHaveAttribute(
      "href",
      expect.stringContaining("destination=20.8108089%2C106.0785961"),
    );
    expect(screen.getByRole("link", { name: /Google Maps/ })).toHaveAttribute(
      "href",
      "https://maps.app.goo.gl/6vjvDYUyKJDQ2rkb7",
    );
  });

  it("mọi liên kết điều hướng trỏ đến một mục có thật", () => {
    const { container } = render(<LandingPage />);
    for (const link of container.querySelectorAll('a[href^="#"]')) {
      expect(container.querySelector(link.getAttribute("href")!)).not.toBeNull();
    }
  });
});
