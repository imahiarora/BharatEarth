import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge } from "@/components/ui/Badge";

describe("Badge", () => {
  it("renders its label text", () => {
    render(<Badge tone="green">online</Badge>);
    expect(screen.getByText("online")).toBeInTheDocument();
  });

  it("renders a status dot when dot is true", () => {
    const { container } = render(
      <Badge tone="red" dot>
        offline
      </Badge>
    );
    expect(container.querySelector("span.rounded-full")).toBeTruthy();
  });
});
