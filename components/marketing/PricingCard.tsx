import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import {
  BillingPeriod,
  highlightsFor,
  priceFor,
  PricingPlan
} from "@/lib/data/pricing";
import { PRODUCT_APP_URL } from "@/lib/data/nav";

// A plan card on /pricing: price, button, then the plan's six highlights.
// Everything else is in the comparison table below the cards. For paying
// every 3 months or yearly, the price is per month, then the exact bill and
// the saving in rupees.
const PricingCard = ({
  plan,
  period = "monthly"
}: {
  plan: PricingPlan;
  period?: BillingPeriod;
}) => {
  const features = highlightsFor(plan);
  const price = priceFor(plan, period);
  const rupees = (n: number) => `${plan.currency}${n.toLocaleString("en-IN")}`;

  return (
    <div
      className="relative rounded-2xl p-7 h-full flex flex-col transition-transform duration-300"
      style={{
        background: "var(--surface)",
        border: plan.recommended
          ? "2px solid var(--primary)"
          : "1px solid var(--border-light)",
        boxShadow: plan.recommended
          ? "0 24px 48px -20px rgba(22,159,73,0.32)"
          : "var(--shadow-card)"
      }}
    >
      {plan.recommended && (
        <span
          className="absolute -top-3.5 left-7 text-xs font-semibold px-3 py-1.5 rounded-full text-white"
          style={{
            background: "var(--button-primary)"
          }}
        >
          Most popular
        </span>
      )}
      <h3
        className="text-xl font-bold mt-2"
        style={{ color: "var(--text-primary)" }}
      >
        {plan.name}
      </h3>
      <p
        className="text-sm mt-1.5 mb-6"
        style={{ color: "var(--text-secondary)" }}
      >
        {plan.tagline}
      </p>
      <div
        className="mb-7 pb-7 border-b"
        style={{ borderColor: "var(--border-light)" }}
      >
        {price === null ? (
          <span
            className="text-4xl font-extrabold"
            style={{ color: "var(--text-primary)", letterSpacing: "-0.02em" }}
          >
            Custom
          </span>
        ) : (
          <>
            <span
              className="text-4xl font-extrabold"
              style={{ color: "var(--text-primary)", letterSpacing: "-0.02em" }}
            >
              {rupees(price.perMonth)}
            </span>
            <span
              className="text-sm font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              {" "}
              /month
            </span>
          </>
        )}
        <p className="text-xs mt-2" style={{ color: "var(--text-secondary)" }}>
          {price === null ? (
            "Priced to your volume"
          ) : price.bill ? (
            <>
              {rupees(price.bill)} billed{" "}
              <span className="whitespace-nowrap">{price.every} + GST</span>
            </>
          ) : (
            "plus 18% GST"
          )}
        </p>
        {price?.save ? (
          <span
            className="inline-block mt-2.5 text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{
              background: "var(--accent-wash)",
              color: "var(--primary-dark)"
            }}
          >
            Save {rupees(price.save)}
          </span>
        ) : null}
      </div>

      <Link
        href={plan.ctaHref === "app" ? PRODUCT_APP_URL : plan.ctaHref}
        className={`${plan.recommended ? "btn-primary" : "btn-secondary"} w-full mb-7`}
      >
        {plan.ctaLabel}
      </Link>

      <div className="space-y-3 flex-1">
        {features.map((f) => (
          <div key={f} className="flex items-start gap-2.5 text-sm">
            <Check
              className="w-4 h-4 mt-0.5 shrink-0"
              style={{ color: "var(--primary)" }}
            />
            <span style={{ color: "var(--text-secondary)" }}>{f}</span>
          </div>
        ))}

        {plan.comingSoon && (
          <>
            <p
              className="font-semibold text-sm pt-2"
              style={{ color: "var(--text-primary)" }}
            >
              Coming soon
            </p>
            {plan.comingSoon.map((f) => (
              <div key={f} className="flex items-start gap-2.5 text-sm mt-3">
                <Check
                  className="w-4 h-4 mt-0.5 shrink-0"
                  style={{ color: "var(--text-muted)" }}
                />
                <span style={{ color: "var(--text-muted)" }}>{f}</span>
              </div>
            ))}
          </>
        )}
        <a
          href="#compare"
          className="inline-block text-sm font-semibold pt-2"
          style={{ color: "var(--primary-dark)" }}
        >
          Everything in {plan.name} <span aria-hidden>↓</span>
        </a>
      </div>
    </div>
  );
};

export default PricingCard;
