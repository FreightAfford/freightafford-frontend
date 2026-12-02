import LegalPage from "../../components/legal/LegalPage";
import { PRIVACY } from "../../content/legal/privacy";

const PrivacyPage = () => (
  <LegalPage
    doc={PRIVACY}
    related={{ label: "Terms of Service", to: "/terms" }}
  />
);

export default PrivacyPage;
