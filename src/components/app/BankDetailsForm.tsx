import { zodResolver } from "@hookform/resolvers/zod";
import { Hash, Landmark, Plus, Save, Trash2, User } from "lucide-react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { useUpdateBillingSettings } from "../../hooks/useSettingsService";
import type { BankAccount } from "../../services/api/settings";
import {
  billingSettingsSchema,
  type BillingSettingsFormInput,
  type BillingSettingsFormValues,
} from "../../validations/billingValidation";
import Button from "../Button";
import { FieldMessage } from "../field";
import Input from "../Input";
import Select from "../Select";

const MAX_ACCOUNTS = 4;
const CURRENCIES = [
  { value: "NGN", label: "NGN (naira)" },
  { value: "USD", label: "USD (dollar)" },
];

const BankDetailsForm = ({
  accounts,
  onCancel,
}: {
  accounts: BankAccount[];
  onCancel: () => void;
}) => {
  const { updateBilling, isPending } = useUpdateBillingSettings();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BillingSettingsFormInput, unknown, BillingSettingsFormValues>({
    resolver: zodResolver(billingSettingsSchema),
    defaultValues: { bankAccounts: accounts },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "bankAccounts",
  });

  const onSave = (data: BillingSettingsFormValues) =>
    updateBilling(data, { onSuccess: () => onCancel() });

  return (
    <form onSubmit={handleSubmit(onSave)} className="@container space-y-5">
      <p className="text-sm text-slate-500">
        Customers pay commission invoices into these accounts. Invoices already
        sent keep the details they were issued with.
      </p>

      {fields.map((field, i) => {
        const err = errors.bankAccounts?.[i];
        return (
          <fieldset
            key={field.id}
            className="space-y-4 rounded-2xl border border-slate-200 p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <legend className="font-display text-sm font-bold text-slate-900">
                Account {i + 1}
              </legend>
              {fields.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  icon={Trash2}
                  onClick={() => remove(i)}
                  disabled={isPending}
                  className="text-red-600"
                >
                  Remove
                </Button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
              <Input
                icon={Landmark}
                label="Bank name"
                placeholder="e.g. Providus Bank"
                {...register(`bankAccounts.${i}.bankName`)}
                error={err?.bankName?.message}
                disabled={isPending}
              />
              <Controller
                control={control}
                name={`bankAccounts.${i}.currency`}
                render={({ field }) => (
                  <Select
                    {...field}
                    label="Currency"
                    options={CURRENCIES}
                    error={err?.currency?.message}
                    disabled={isPending}
                  />
                )}
              />
              {/* Names run long, so name and number get full rows. */}
              <div className="@lg:col-span-2">
                <Input
                  icon={User}
                  label="Account name"
                  {...register(`bankAccounts.${i}.accountName`)}
                  error={err?.accountName?.message}
                  disabled={isPending}
                />
              </div>
              <div className="@lg:col-span-2">
                <Input
                  icon={Hash}
                  label="Account number"
                  inputMode="numeric"
                  {...register(`bankAccounts.${i}.accountNumber`)}
                  error={err?.accountNumber?.message}
                  disabled={isPending}
                />
              </div>
            </div>
          </fieldset>
        );
      })}

      <FieldMessage
        id="bank-accounts"
        error={errors.bankAccounts?.root?.message}
      />

      {fields.length < MAX_ACCOUNTS && (
        <Button
          type="button"
          variant="outline"
          icon={Plus}
          onClick={() =>
            append({
              bankName: "",
              accountName: "",
              accountNumber: "",
              currency: "USD",
            })
          }
          disabled={isPending}
          className="w-full rounded-xl"
        >
          Add account
        </Button>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 @md:flex-row @md:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isPending}
          className="rounded-xl"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          icon={Save}
          isLoading={isPending}
          className="rounded-xl"
        >
          Save bank details
        </Button>
      </div>
    </form>
  );
};

export default BankDetailsForm;
