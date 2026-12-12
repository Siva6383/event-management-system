import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import QuantityStepper from "../src/components/common/QuantityStepper";

function Harness({ max }: { max: number }) {
  const [v, setV] = useState(1);
  return <QuantityStepper value={v} max={max} onChange={setV} />;
}

describe("QuantityStepper", () => {
  it("cannot go below 1", () => {
    render(<Harness max={5} />);
    expect(screen.getByRole("button", { name: /decrease/i })).toBeDisabled();
  });
  it("stops at the available seats", async () => {
    render(<Harness max={2} />);
    await userEvent.click(screen.getByRole("button", { name: /increase/i }));
    expect(screen.getByRole("status")).toHaveTextContent("2");
    expect(screen.getByRole("button", { name: /increase/i })).toBeDisabled();
  });
});
