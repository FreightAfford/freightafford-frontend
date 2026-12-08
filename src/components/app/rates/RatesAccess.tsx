import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useUser } from "../../../hooks/useAuthService";
import { useKycStatus } from "../../../hooks/useKycService";
import { isPremiumCustomer } from "../../../utils/rates";
import SmallLoader from "../../SmallLoader";
import LockedRates from "./LockedRates";

// Contract rates: staff always see them; commission customers once their
// business is verified; premium customers never (the API checks the same).
const RatesAccess = ({ children }: { children: ReactNode }) => {
  const { user, isPending: userPending } = useUser();
  const isCustomer = user?.role === "customer";
  const premium = isPremiumCustomer(user);
  const { status, isPending: kycPending } = useKycStatus(
    isCustomer && !premium,
  );

  if (premium) return <Navigate to="/app/customer" replace />;

  if (userPending || (isCustomer && kycPending))
    return (
      <div className="flex items-center justify-center gap-2 p-10 text-slate-500">
        <SmallLoader /> Loading…
      </div>
    );

  if (isCustomer && status !== "approved") return <LockedRates />;

  return children;
};

export default RatesAccess;
