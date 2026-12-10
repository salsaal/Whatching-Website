import React from "react";
import { BillingPeriod, billingPeriods } from "@/lib/data/pricing";

// Monthly · Every 3 months · Yearly, above the plans on /pricing. These are
// real radio buttons, so arrow keys and screen readers work as expected.
const BillingSwitch = ({
  value,
  onChange
}: {
  value: BillingPeriod;
  onChange: (period: BillingPeriod) => void;
}) => (
  <div
    role="radiogroup"
    aria-label="How often you pay"
    className="inline-flex p-1 rounded-full"
    style={{
      background: "var(--surface)",
      border: "1px solid var(--border-light)",
      boxShadow: "var(--shadow-card)"
    }}
  >
    {billingPeriods.map((p) => {
      const on = p.id === value;
      return (
        <label
          key={p.id}
          className="cursor-pointer select-none rounded-full px-4 sm:px-5 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--primary)]"
          style={
            on
              ? { background: "var(--graphite)", color: "#ffffff" }
              : { color: "var(--text-secondary)" }
          }
        >
          <input
            type="radio"
            name="billing-period"
            value={p.id}
            checked={on}
            onChange={() => onChange(p.id)}
            className="sr-only"
          />
          {p.label}
        </label>
      );
    })}
  </div>
);

export default BillingSwitch;
