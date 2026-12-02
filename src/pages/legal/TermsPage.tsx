import LegalPage from "../../components/legal/LegalPage";
import { TERMS } from "../../content/legal/terms";

const TermsPage = () => (
  <LegalPage
    doc={TERMS}
    related={{ label: "Privacy Policy", to: "/privacy" }}
  />
);

export default TermsPage;
