import { z } from "zod";

const text = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `Add the ${label}`)
    .max(max, `${label[0].toUpperCase()}${label.slice(1)} is too long`);

// Mirrors the backend rules in billing-settings.validation.ts
export const billingSettingsSchema = z.object({
  bankAccounts: z
    .array(
      z.object({
        bankName: text("bank name", 80),
        accountName: text("account name", 120),
        accountNumber: z
          .string()
          .transform((v) => v.replace(/\s+/g, ""))
          .pipe(
            z.string().regex(/^\d{6,20}$/, "Use 6 to 20 digits, numbers only"),
          ),
        currency: z.enum(["NGN", "USD"], "Choose a currency"),
      }),
    )
    .min(1, "Add at least one bank account")
    .max(4, "Add at most four bank accounts"),
});

export type BillingSettingsFormInput = z.input<typeof billingSettingsSchema>;
export type BillingSettingsFormValues = z.output<typeof billingSettingsSchema>;
