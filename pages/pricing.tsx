import React, { useState } from "react";
import { Check, CheckCircle2, CreditCard, Minus, Store } from "lucide-react";
import Seo from "@/components/Seo/Seo";
import { faqSchema, softwareApplicationSchema } from "@/lib/seo";
import SiteShell from "@/components/marketing/SiteShell";
import FaqAccordion from "@/components/marketing/FaqAccordion";
import FinalCta from "@/components/marketing/FinalCta";
import PricingCard from "@/components/marketing/PricingCard";
import BillingSwitch from "@/components/marketing/BillingSwitch";
import MetaCostCalculator from "@/components/marketing/MetaCostCalculator";
import { Reveal, SectionHeading } from "@/components/marketing/Primitives";
import {
  BillingPeriod,
  metaConversationPricing,
  metaPricingSource,
  priceFor,
  pricingFaq,
  pricingPlans,
  storeAddon,
  contactPack,
  yearlyPaymentNote
} from "@/lib/data/pricing";

type Value = string | boolean;
type Row = { label: string; values: [Value, Value, Value] };

// Every plan feature from lib/data/pricing.ts, grouped. Enterprise includes
// everything in Pro.
const comparisonGroups: { heading: string; rows: Row[] }[] = [
  {
    heading: "Limits",
    rows: [
      {
        label: "Contacts",
        values: ["Unlimited", "Unlimited", "Unlimited"]
      },
      {
        label: "Sending list",
        values: ["10,000", "25,000", "More"]
      },
      { label: "WhatsApp numbers", values: ["1", "Up to 2", "More"] },
      {
        label: "Team members",
        values: ["Owner + 2", "Owner + 5", "Unlimited"]
      },
      { label: "AI usage included", values: ["1M", "3M", "Unlimited"] },
      {
        label: "Incoming customer messages",
        values: ["Unlimited", "Unlimited", "Unlimited"]
      },
      { label: "Markup on Meta's charges", values: ["0%", "0%", "0%"] }
    ]
  },
  {
    heading: "WhatsApp",
    rows: [
      { label: "Bulk messaging and broadcasts", values: [true, true, true] },
      { label: "Message template management", values: [true, true, true] },
      { label: "Drag-and-drop chatbot builder", values: [true, true, true] },
      { label: "WhatsApp AI agent", values: [true, true, true] },
      { label: "Automatic follow-up bot", values: [true, true, true] },
      { label: "Automatic lead qualification", values: [true, true, true] },
      { label: "Click-to-WhatsApp ad tracking", values: [true, true, true] },
      {
        label: "Keep using the WhatsApp Business app",
        values: [true, true, true]
      },
      {
        label: "API and WhatsApp login codes",
        values: [false, true, true]
      },
      { label: "WhatsApp Forms", values: [false, true, true] }
    ]
  },
  {
    heading: "Instagram",
    rows: [
      { label: "Instagram automations", values: [false, true, true] },
      { label: "Automatic replies to comments", values: [false, true, true] },
      { label: "Chatbot builder for Instagram", values: [false, true, true] },
      { label: "Instagram AI agent", values: [false, true, true] },
      {
        label: "Unlimited Instagram conversations",
        values: [false, true, true]
      }
    ]
  },
  {
    heading: "Online store",
    rows: [
      {
        label: "WooCommerce store",
        values: [
          "₹499/month add-on, incl. GST",
          "₹499/month add-on, incl. GST",
          "Included"
        ]
      }
    ]
  },
  {
    heading: "Team and support",
    rows: [
      { label: "Shared team inbox", values: [true, true, true] },
      { label: "Role-based team permissions", values: [true, true, true] },
      { label: "Analytics dashboard", values: [true, true, true] },
      {
        label: "Custom set-up for your business",
        values: [false, false, true]
      },
      { label: "Dedicated account manager", values: [false, false, true] },
      { label: "Priority support", values: [false, false, true] }
    ]
  }
];

// The cases where Meta doesn't charge, from Meta's pricing page.
const freeCases = [
  {
    title: "Messages to you are free",
    desc: "Meta never charges for messages customers send you."
  },
  {
    title: "1,000 free replies a month",
    desc: "Replies within 24 hours of a customer's message are free for the first 1,000 each month, for each number."
  },
  {
    title: "Free after a Click-to-WhatsApp ad",
    desc: "When someone messages you from your ad on their phone and you reply within 24 hours, that chat is free for up to 7 days."
  }
];

const Cell = ({ value }: { value: Value }) => {
  if (typeof value === "boolean") {
    return value ? (
      <Check
        className="w-4 h-4 mx-auto"
        style={{ color: "var(--primary)" }}
        aria-label="Included"
      />
    ) : (
      <Minus
        className="w-4 h-4 mx-auto"
        style={{ color: "var(--text-muted)" }}
        aria-label="Not included"
      />
    );
  }
  return <span style={{ color: "var(--text-body)" }}>{value}</span>;
};

// How yearly plans are paid; shown when Yearly is picked.
const YearlyNote = ({ className }: { className: string }) => (
  <p
    className={`text-sm text-center ${className}`}
    style={{ color: "var(--text-secondary)" }}
  >
    <CreditCard
      className="inline w-4 h-4 -mt-0.5 mr-1.5"
      style={{ color: "var(--primary)" }}
      aria-hidden
    />
    {yearlyPaymentNote}
  </p>
);

const PricingPage = () => {
  // Opens on Yearly (owner's choice); Monthly and Quarterly are one tap away.
  const [period, setPeriod] = useState<BillingPeriod>("yearly");

  return (
    <>
      <Seo
        title="WhatsApp Business API Pricing in India | Whatching"
        description="Plans from ₹2,099/month billed yearly + GST. Meta's WhatsApp message charges are passed through at 0% markup. Compare Basic, Pro and Enterprise. Free 7-day Pro trial."
        path="/pricing"
        jsonLd={[softwareApplicationSchema, faqSchema(pricingFaq)]}
      />
      <SiteShell>
        <section className="hero-section !min-h-0 !pt-32 !pb-12">
          <div className="container-wide relative text-center">
            <Reveal>
              <SectionHeading
                as="h1"
                align="center"
                eyebrow="Pricing"
                title="Flexible pricing for every business."
                description={
                  <>
                    Plans from ₹2,099 a month, billed yearly, plus GST.
                    Meta&apos;s own message charges are passed on at 0% markup.
                    Start your free{" "}
                    <span className="whitespace-nowrap">7-day</span> trial of
                    Pro. No card needed.
                  </>
                }
              />
            </Reveal>
          </div>
        </section>

        <section className="pb-8">
          <div className="container-wide">
            <div className="flex flex-col items-center mb-10">
              <BillingSwitch value={period} onChange={setPeriod} />
              {/* On phones the plans stack, so the yearly line goes here. */}
              {period === "yearly" && (
                <YearlyNote className="md:hidden mt-4 max-w-sm" />
              )}
            </div>

            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
              {pricingPlans.map((plan, i) => (
                <Reveal key={plan.id} delay={i * 0.08}>
                  <PricingCard plan={plan} period={period} />
                </Reveal>
              ))}
            </div>

            {period === "yearly" && (
              <YearlyNote className="hidden md:block mt-6 max-w-5xl mx-auto" />
            )}

            {/* Contact packs, for a bigger sending list on Basic or Pro. */}
            <p
              className="text-sm text-center mt-6 max-w-5xl mx-auto"
              style={{ color: "var(--text-secondary)" }}
            >
              <span
                className="font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                {contactPack.lead}
              </span>{" "}
              {contactPack.text}
            </p>

            {/* Store add-on, sold on top of Basic or Pro. */}
            <Reveal delay={0.2}>
              <div
                id="store-add-on"
                className="max-w-5xl mx-auto mt-6 rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center gap-4 md:gap-8"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border-light)",
                  boxShadow: "var(--shadow-card)"
                }}
              >
                <span
                  className="w-11 h-11 rounded-xl grid place-items-center shrink-0"
                  style={{ background: "var(--accent-wash)" }}
                  aria-hidden
                >
                  <Store
                    className="w-5 h-5"
                    style={{ color: "var(--primary)" }}
                  />
                </span>
                <div className="flex-1 min-w-0">
                  <h3
                    className="text-lg font-bold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {storeAddon.name}
                  </h3>
                  <p
                    className="text-sm mt-1 leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {storeAddon.desc}
                  </p>
                  <p
                    className="text-xs font-semibold mt-2"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {storeAddon.soon}
                  </p>
                </div>
                <div className="shrink-0 md:text-right">
                  <p style={{ color: "var(--text-primary)" }}>
                    <span
                      className="text-2xl font-extrabold"
                      style={{ letterSpacing: "-0.02em" }}
                    >
                      {storeAddon.price}
                    </span>
                    <span
                      className="text-sm ml-1"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {storeAddon.period}
                    </span>
                  </p>
                  <p
                    className="text-sm mt-0.5"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {storeAddon.note} Included in Enterprise.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Comparison table. The header row stays in view on wide screens. */}
        <section className="section-padding-large" id="compare">
          <div className="container-wide">
            <SectionHeading align="center" title="Compare every plan" />
            <div className="mt-10 max-w-4xl mx-auto">
              <table className="w-full text-[14px] sm:text-[15px] border-collapse">
                <caption className="sr-only">
                  Features included in each Whatching plan
                </caption>
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="text-left py-3 pr-2 sm:pr-4 font-semibold lg:sticky lg:top-[84px] z-10"
                      style={{
                        color: "var(--text-secondary)",
                        background: "var(--background)"
                      }}
                    >
                      Feature
                    </th>
                    {pricingPlans.map((p) => (
                      <th
                        key={p.id}
                        scope="col"
                        className="py-3 px-1.5 sm:px-4 text-center font-semibold lg:sticky lg:top-[84px] z-10"
                        style={{
                          color: "var(--text-primary)",
                          background: "var(--background)"
                        }}
                      >
                        {p.name}
                        <span
                          className="block text-xs font-normal"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {(() => {
                            const price = priceFor(p, period);
                            return price === null
                              ? "Custom"
                              : `${p.currency}${price.perMonth.toLocaleString("en-IN")}/month`;
                          })()}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                {comparisonGroups.map((group) => (
                  <tbody key={group.heading}>
                    <tr>
                      <th
                        colSpan={4}
                        scope="colgroup"
                        className="text-left pt-7 pb-2 text-sm font-semibold"
                        style={{ color: "var(--primary-dark)" }}
                      >
                        {group.heading}
                      </th>
                    </tr>
                    {group.rows.map((row) => (
                      <tr
                        key={row.label}
                        style={{ borderTop: "1px solid var(--border-light)" }}
                      >
                        <th
                          scope="row"
                          className="text-left font-medium py-3 pr-2 sm:pr-4"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {row.label}
                        </th>
                        {row.values.map((v, i) => (
                          <td
                            key={i}
                            className="py-3 px-1.5 sm:px-4 text-center tabular-nums"
                          >
                            <Cell value={v} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
            <p
              className="text-sm text-center mt-6"
              style={{ color: "var(--text-secondary)" }}
            >
              Plan prices are per month, plus 18% GST. Pay monthly, quarterly or
              yearly. The Store add-on and contact packs are always monthly, GST
              included. Cancel any time and your plan runs to the end of the
              period you paid for.
            </p>
          </div>
        </section>

        {/* What Meta charges: what's free, the rate table and a calculator */}
        <section
          className="section-padding-large"
          style={{ background: "var(--background-secondary)" }}
          id="meta-charges"
        >
          <div className="container-wide">
            <div className="mb-12">
              <SectionHeading
                align="center"
                title="What Meta charges per message"
                description="Your plan covers Whatching. Meta also charges a small fee for each message you send, based on its type. We pass it on at Meta's own rate, with 0% markup."
              />
            </div>

            <ul className="grid md:grid-cols-3 gap-x-8 gap-y-5 mb-10">
              {freeCases.map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 mt-0.5 shrink-0"
                    style={{ color: "var(--primary)" }}
                    aria-hidden
                  />
                  <span>
                    <span
                      className="block font-semibold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {item.title}
                    </span>
                    <span
                      className="block text-sm mt-1 leading-relaxed"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {item.desc}
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <div
                className="lg:col-span-7 rounded-2xl overflow-hidden"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border-light)"
                }}
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-[15px] border-collapse">
                    <caption className="sr-only">
                      Meta&apos;s WhatsApp rates for India, per message, as of{" "}
                      {metaPricingSource.asOf}
                    </caption>
                    <thead>
                      <tr style={{ background: "var(--surface-hover)" }}>
                        <th
                          scope="col"
                          className="text-left text-sm font-semibold px-5 py-3"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          Message type
                        </th>
                        <th
                          scope="col"
                          className="text-right text-sm font-semibold px-5 py-3 whitespace-nowrap"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          Per message
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {metaConversationPricing.map((item) => (
                        <tr
                          key={item.category}
                          className="border-t"
                          style={{ borderColor: "var(--border-light)" }}
                        >
                          <th
                            scope="row"
                            className="text-left font-normal px-5 py-4 align-top"
                          >
                            <span
                              className="block font-semibold"
                              style={{ color: "var(--text-primary)" }}
                            >
                              {item.category}
                            </span>
                            <span
                              className="block text-sm mt-0.5"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              {item.desc}
                            </span>
                          </th>
                          <td
                            className="text-right px-5 py-4 align-top font-semibold tabular-nums whitespace-nowrap"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {item.price}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p
                  className="text-xs px-5 py-4 border-t"
                  style={{
                    color: "var(--text-muted)",
                    borderColor: "var(--border-light)"
                  }}
                >
                  Meta&apos;s list rates for India in INR, as of{" "}
                  {metaPricingSource.asOf}. Source:{" "}
                  <a
                    href={metaPricingSource.url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    Meta&apos;s WhatsApp pricing page
                  </a>
                  . Meta may change these rates.
                </p>
              </div>

              <div className="lg:col-span-5">
                <MetaCostCalculator />
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section-padding-large">
          <div className="container-wide max-w-2xl">
            <Reveal>
              <SectionHeading align="center" title="Pricing questions" />
            </Reveal>
            <div className="mt-10">
              <FaqAccordion items={pricingFaq} />
            </div>
          </div>
        </section>

        <FinalCta />
      </SiteShell>
    </>
  );
};

export default PricingPage;
