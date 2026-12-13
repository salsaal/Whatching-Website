import React from "react";
import { CreditCard } from "lucide-react";
import { yearlyPaymentNote } from "@/lib/data/pricing";

// How yearly plans are paid; shown on /pricing and the home page when
// Yearly is picked.
const YearlyNote = ({
  className,
  color = "var(--text-secondary)"
}: {
  className: string;
  color?: string;
}) => (
  <p className={`text-sm text-center ${className}`} style={{ color }}>
    <CreditCard
      className="inline w-4 h-4 -mt-0.5 mr-1.5"
      style={{ color: "var(--primary)" }}
      aria-hidden
    />
    {yearlyPaymentNote}
  </p>
);

export default YearlyNote;
