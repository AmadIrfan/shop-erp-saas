// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CustomToast } from "../../../crm-ui/src/components/custom-toast";
import { PhoneInput } from "../../../crm-ui/src/components/phone-input";

describe("UI Component Tests: CustomToast & PhoneInput", () => {
  it("renders CustomToast variants and triggers onDismiss", () => {
    const onDismiss = vi.fn();
    render(
      <CustomToast
        id="t-1"
        variant="success"
        message="Print settings updated in DB"
        onDismiss={onDismiss}
      />
    );
    expect(screen.getByRole("alert").textContent).toContain("Print settings updated in DB");
    const dismissBtn = screen.getByRole("button");
    fireEvent.click(dismissBtn);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("normalizes pasted local PK numbers and international numbers in PhoneInput", () => {
    const onChange = vi.fn();
    render(<PhoneInput label="WhatsApp" defaultCountry="PK" value="" onChange={onChange} />);
    const input = screen.getByRole("textbox");

    fireEvent.change(input, { target: { value: "0300 1234567" } });
    expect(onChange).toHaveBeenLastCalledWith("+923001234567");

    fireEvent.change(input, { target: { value: "+44 7911 123456" } });
    expect(onChange).toHaveBeenLastCalledWith("+447911123456");
  });
});
