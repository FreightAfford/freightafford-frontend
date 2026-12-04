import { Landmark, PencilLine } from "lucide-react";
import moment from "moment";
import { useState } from "react";
import {
  useGetBillingSettings,
  useGetExchangeRate,
} from "../../hooks/useSettingsService";
import Button from "../Button";
import Modal from "../Modal";
import SmallLoader from "../SmallLoader";
import AccountNumber from "./AccountNumber";
import BankDetailsForm from "./BankDetailsForm";
import { Panel } from "./details/DetailParts";

// The accounts printed on commission invoices. Admins can edit them.
const BankDetailsCard = ({ canEdit }: { canEdit: boolean }) => {
  const { billing, isPending, error } = useGetBillingSettings();
  const { exchangeRate, error: rateError } = useGetExchangeRate();
  const [isEditing, setIsEditing] = useState(false);
  const accounts = billing?.bankAccounts ?? [];

  return (
    <Panel
      title="Payment details"
      icon={Landmark}
      action={
        canEdit &&
        billing && (
          <Button
            variant="outline"
            size="sm"
            icon={PencilLine}
            onClick={() => setIsEditing(true)}
            className="rounded-xl"
          >
            Edit
          </Button>
        )
      }
      className="@container mb-6"
    >
      {isPending ? (
        <SmallLoader />
      ) : error ? (
        <p className="text-sm text-red-600">
          Couldn&apos;t load the bank details. Refresh to try again.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 items-start gap-4 @3xl:grid-cols-[1fr_16rem]">
            <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
              {accounts.map((account) => (
                <li
                  key={`${account.currency}-${account.accountNumber}`}
                  className="flex flex-col gap-2 p-4 @md:flex-row @md:items-center @md:justify-between @md:gap-6"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-semibold text-slate-900">
                      <span className="truncate">{account.bankName}</span>
                      <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-slate-600">
                        {account.currency}
                      </span>
                    </p>
                    <p className="mt-0.5 text-sm break-words text-slate-500">
                      {account.accountName}
                    </p>
                  </div>
                  <AccountNumber value={account.accountNumber} />
                </li>
              ))}
            </ul>

            <div className="bg-brand/5 ring-brand/10 flex flex-col justify-center rounded-xl p-4 ring-1">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Today&apos;s rate
              </p>
              {exchangeRate ? (
                <>
                  <p className="font-display mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                    ₦
                    {exchangeRate.rate.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                  <p className="text-sm text-slate-500">
                    per $1 · {moment(exchangeRate.rateDate).format("ll")}
                  </p>
                  {exchangeRate.stale && (
                    <p className="mt-2 text-xs font-medium text-amber-700">
                      Provider unreachable; showing the last saved rate.
                    </p>
                  )}
                  <a
                    href="https://www.exchangerate-api.com"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 text-[11px] text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline"
                  >
                    Rates by Exchange Rate API
                  </a>
                </>
              ) : (
                <p className="mt-1 text-sm text-slate-500">
                  {rateError ? "Unavailable right now." : "Loading…"}
                </p>
              )}
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Printed on every new commission invoice.
            {billing?.updatedAt &&
              ` Last changed ${moment(billing.updatedAt).format("ll")}${
                billing.updatedBy?.fullname
                  ? ` by ${billing.updatedBy.fullname}`
                  : ""
              }.`}
          </p>
        </>
      )}

      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Edit payment details"
        size="lg"
      >
        <BankDetailsForm
          accounts={accounts}
          onCancel={() => setIsEditing(false)}
        />
      </Modal>
    </Panel>
  );
};

export default BankDetailsCard;
