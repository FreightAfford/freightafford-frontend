import { Check, Copy } from "lucide-react";
import { useState } from "react";
import cn from "../../utils/cn";

// Account number with a copy button.
const AccountNumber = ({ value }: { value: string }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked: the number is still on screen.
    }
  };
  return (
    <div className="flex shrink-0 items-center gap-1">
      <span className="font-display text-lg font-bold tracking-wide text-slate-900 tabular-nums">
        {value}
      </span>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Account number copied" : "Copy account number"}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
          copied
            ? "text-kelp bg-kelp/10"
            : "text-slate-400 hover:bg-slate-100 hover:text-slate-700",
        )}
      >
        {copied ? (
          <Check aria-hidden="true" className="h-4 w-4" />
        ) : (
          <Copy aria-hidden="true" className="h-4 w-4" />
        )}
      </button>
    </div>
  );
};

export default AccountNumber;
