export interface FeatureGroup {
  heading: string;
  items: string[];
}

// How often a plan is paid for. /pricing and the home page plans open on
// Yearly; the rest of the site quotes the monthly price.
export type BillingPeriod = "monthly" | "quarterly" | "yearly";

export const billingPeriods: {
  id: BillingPeriod;
  label: string;
  /** How often the bill comes: "₹6,897 billed quarterly". */
  billed?: string;
  /** Pill on the switch. Must be true for every plan: it's the lowest
   *  saving (Basic saves 8.0% quarterly and 16.0% yearly, Pro 7.5% and
   *  15.0%). Recheck if a price changes. */
  pill?: string;
}[] = [
  { id: "monthly", label: "Monthly" },
  { id: "quarterly", label: "Quarterly", billed: "quarterly", pill: "Save 7%" },
  { id: "yearly", label: "Yearly", billed: "yearly", pill: "Save 15%" }
];

// The price for paying quarterly or yearly: a per-month price, the exact
// bill and the saving against paying monthly, in rupees (never a percentage).
export interface PeriodPrice {
  perMonth: number;
  bill: number;
  save: number;
}

export interface PricingPlan {
  id: string;
  name: string;
  tagline: string;
  monthlyPrice: number | null;
  currency: string;
  recommended?: boolean;
  ctaLabel: string;
  ctaHref: string;
  features: string[];
  featureGroups?: FeatureGroup[];
  comingSoon?: string[];
  /** Basic and Pro only. Owner's figures, 10 December 2026. */
  periodPrices?: Partial<Record<BillingPeriod, PeriodPrice>>;
}

// Plan data as provided by Whatching — kept as source of truth.
export const pricingPlans: PricingPlan[] = [
  {
    id: "basic",
    name: "Basic",
    tagline: "For small businesses getting started on WhatsApp.",
    monthlyPrice: 2499,
    periodPrices: {
      quarterly: { perMonth: 2299, bill: 6897, save: 600 },
      yearly: { perMonth: 2099, bill: 25188, save: 4800 }
    },
    currency: "₹",
    ctaLabel: "Get started",
    ctaHref: "app",
    features: [
      "Bulk WhatsApp messaging",
      "Save unlimited contacts",
      "10,000 in your sending list",
      "Automatic lead qualification",
      "0% markup on Meta's charges",
      "Drag-and-drop chatbot builder",
      "Automatic follow-up bot",
      "WhatsApp AI agent",
      "AI usage included: 1M",
      "Owner + 2 team members",
      "Role-based team permissions",
      "Keep using the WhatsApp Business app on the same number",
      "1 WhatsApp number",
      "Message template management",
      "Analytics dashboard",
      "Unlimited incoming customer messages",
      "Shared team inbox",
      "Click-to-WhatsApp ad tracking"
    ]
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "More automation and Instagram for growing businesses.",
    monthlyPrice: 3999,
    periodPrices: {
      quarterly: { perMonth: 3699, bill: 11097, save: 900 },
      yearly: { perMonth: 3399, bill: 40788, save: 7200 }
    },
    currency: "₹",
    recommended: true,
    ctaLabel: "Start free trial",
    ctaHref: "app",
    features: [
      "Everything in Basic",
      "Save unlimited contacts",
      "25,000 in your sending list",
      "Up to 2 WhatsApp numbers",
      "Owner + 5 team members",
      "AI usage included: 3M",
      "API and WhatsApp login codes"
    ],
    featureGroups: [
      {
        heading: "Instagram",
        items: [
          "Instagram automations",
          "Unlimited Instagram conversations",
          "Drag-and-drop chatbot builder for Instagram",
          "Instagram AI agent",
          "Automatic replies to Instagram comments"
        ]
      },
      {
        // Forms live since 10 Dec 2026, bookings and booking reminders since
        // 13 Dec, on Pro and Enterprise. No outside calendar sync.
        heading: "WhatsApp",
        items: ["WhatsApp Forms", "WhatsApp bookings with reminders"]
      }
    ]
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "For businesses with more numbers or very high volumes.",
    monthlyPrice: null,
    currency: "₹",
    ctaLabel: "Contact sales",
    ctaHref: "mailto:hello@whatching.com?subject=Enterprise%20plan",
    features: [
      "Everything in Pro",
      "Save unlimited contacts",
      "A bigger sending list",
      "Store included",
      "Custom set-up for your business",
      "Unlimited team members",
      "More WhatsApp numbers",
      "Unlimited AI usage",
      "Dedicated account manager",
      "Priority support"
    ]
  }
];

// The highlights shown on each plan card (home and /pricing). They are
// picked from each plan's own feature list above, so wording stays in sync;
// the full comparison table on /pricing lists everything.
const highlightNames: Record<string, string[]> = {
  basic: [
    "Save unlimited contacts",
    "10,000 in your sending list",
    "Drag-and-drop chatbot builder",
    "WhatsApp AI agent",
    "Owner + 2 team members",
    "Shared team inbox"
  ],
  pro: [
    "Everything in Basic",
    "Save unlimited contacts",
    "25,000 in your sending list",
    "Up to 2 WhatsApp numbers",
    "Owner + 5 team members",
    "API and WhatsApp login codes",
    "Instagram automations",
    "Instagram AI agent",
    "WhatsApp Forms",
    "WhatsApp bookings with reminders"
  ],
  enterprise: [
    "Everything in Pro",
    "Save unlimited contacts",
    "A bigger sending list",
    "Store included",
    "Unlimited team members",
    "More WhatsApp numbers",
    "Dedicated account manager",
    "Priority support"
  ]
};

export const highlightsFor = (plan: PricingPlan) => {
  const wanted = highlightNames[plan.id] ?? [];
  const pool = [
    ...plan.features,
    ...(plan.featureGroups?.flatMap((g) => g.items) ?? [])
  ];
  return pool.filter((feature) => wanted.includes(feature));
};

// What a plan card shows for a billing period: null for Enterprise (custom),
// the monthly price alone, or the per-month price with the bill and saving.
export const priceFor = (
  plan: PricingPlan,
  period: BillingPeriod
): (Partial<PeriodPrice> & { perMonth: number; billed?: string }) | null => {
  if (plan.monthlyPrice === null) return null;
  const p = period === "monthly" ? undefined : plan.periodPrices?.[period];
  if (!p) return { perMonth: plan.monthlyPrice };
  return {
    ...p,
    billed: billingPeriods.find((b) => b.id === period)?.billed
  };
};

// Shown under the plans when Yearly is picked.
export const yearlyPaymentNote =
  "Paid by card (Visa or Mastercard). Your bank may ask you to approve each yearly payment.";

// The store add-on, sold on top of Basic or Pro and included in Enterprise.
// WooCommerce only for now; the Shopify app is not listed yet.
export const storeAddon = {
  name: "Store add-on",
  price: "₹499",
  period: "/month incl. GST",
  desc: "Connect your WooCommerce store: order confirmations, cash-on-delivery confirmations and cart reminders on WhatsApp.",
  soon: "Shopify: coming soon.",
  note: "Free during the 7-day trial."
};

// Contact packs: each adds 5,000 contacts to the sending list for ₹499 a
// month, GST included. Up to 2 packs on Basic and 10 on Pro; not part of
// Enterprise. Shown as one line under the plans (home and /pricing).
export const contactPack = {
  lead: "Need more?",
  text: "Add 5,000 contacts to your sending list for ₹499/month (GST included)."
};

// Meta's per-message list rates for India in INR, read from Meta's official
// pricing page (rate card effective 1 October 2026, checked 18 November 2026).
// Update the date and figures together when Meta changes them.
export const metaPricingSource = {
  asOf: "1 October 2026",
  url: "https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing"
};

export const metaConversationPricing = [
  {
    category: "Marketing",
    desc: "Offers, announcements and reminders to buy",
    price: "₹0.8631"
  },
  {
    category: "Utility",
    desc: "Order updates, receipts and account alerts",
    price: "₹0.1150"
  },
  {
    category: "Authentication",
    desc: "Login and verification codes to Indian numbers",
    price: "₹0.1150"
  },
  {
    category: "Authentication, international",
    desc: "Login codes sent to Indian numbers by businesses based outside India",
    price: "₹2.4971"
  },
  {
    category: "Service",
    desc: "Replies within 24 hours of a customer's message. The first 1,000 a month are free for each number.",
    price: "₹0.1150"
  }
];

export const pricingFaq = [
  {
    question: "Is the connection to WhatsApp included in the plan?",
    answer:
      "Yes. Your Whatching plan includes connecting your number to Meta's official WhatsApp Business Platform. Meta charges a small fee per message separately, based on the message type."
  },
  {
    question: "Are Meta charges included in the plan price?",
    answer:
      "No. Meta's message charges are billed at official rates with 0% markup, separate from your Whatching subscription — see the breakdown below."
  },
  {
    question: "What is the sending list?",
    answer:
      "You can save as many WhatsApp contacts as you like. Your sending list holds up to 10,000 of them (25,000 on Pro), and they get your broadcasts and drips. Set aside contacts you no longer message: they keep their chats, leave the sending list and don't count, and they come back by themselves if they message you. If your sending list goes over, you have 7 days to set some aside or move up a plan before new broadcasts pause. Chats, bot replies and order messages always work for every contact. Need more room? Add 5,000 contacts for ₹499 a month, up to 2 packs on Basic and 10 on Pro."
  },
  {
    question: "Is the store integration included?",
    answer:
      "It's an add-on: ₹499/month (GST included) for one WooCommerce store. It's included in the free trial and in Enterprise. Your store stays connected if you turn it off; messages just pause. Shopify is coming soon."
  },
  {
    question: "Can I pay quarterly or yearly?",
    answer:
      "Yes, and the monthly price goes down. Basic is ₹2,299 a month when you pay quarterly (₹6,897 each time) or ₹2,099 a month when you pay yearly (₹25,188). Pro is ₹3,699 a month quarterly (₹11,097) or ₹3,399 a month yearly (₹40,788). Prices are plus 18% GST. Yearly plans are paid by card (Visa or Mastercard), and your bank may ask you to approve each yearly payment. The Store add-on and contact packs stay monthly."
  },
  {
    question: "Can I cancel anytime?",
    answer:
      "Yes. If you cancel, your plan stays active until the end of the period you've paid for: the month, the quarter or the year. That period isn't refunded."
  },
  {
    question: "How does message pricing work?",
    answer:
      "Meta charges per message. Messages customers send you are free. Each WhatsApp number gets 1,000 free replies (service messages) a month, then ₹0.1150 each. Chats that start from a Click-to-WhatsApp ad are free for up to 7 days if you reply within 24 hours. Marketing, utility and login-code messages are charged at Meta's rate for India, with 0% markup from us."
  },
  {
    question: "Can I buy more AI usage?",
    answer:
      "Yes. Each plan includes AI usage (1M on Basic, 3M on Pro). If you need more, you can buy AI token top-ups from inside Whatching."
  },
  {
    question: "Can I add team members?",
    answer:
      "Yes. Basic includes the owner plus 2 team members and Pro includes the owner plus 5, with role-based permissions on every plan."
  },
  {
    question: "Can I use Instagram automation?",
    answer:
      "Yes — Instagram automation is included on the Pro plan, with comment and DM automation, an Instagram AI agent, and unlimited conversations."
  },
  {
    question: "Can agencies manage multiple businesses?",
    answer:
      "Yes — manage several client businesses from one login. Each business has its own plan. Contact sales if you need custom terms."
  }
];
