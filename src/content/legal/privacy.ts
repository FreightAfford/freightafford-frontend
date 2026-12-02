import type { LegalDocument } from "./types";

// Drafted from what the platform actually collects and where it sends it
// (backend models, Cloudinary, Resend, Maersk, Render/Vercel hosting).
// Written against the Nigeria Data Protection Act 2023 (NDPA); to be
// reviewed by a Nigerian legal practitioner before launch.
export const PRIVACY: LegalDocument = {
  title: "Privacy Policy",
  effectiveDate: "2026-12-02",
  intro: [
    "This Privacy Policy explains how FreightAfford International collects, uses, shares and protects personal data when you visit our website, create an account or use our freight booking services.",
    "We process personal data in line with the Nigeria Data Protection Act 2023 and other applicable law. By using our services, you acknowledge that your personal data will be handled as described here.",
  ],
  sections: [
    {
      id: "who-we-are",
      title: "Who we are",
      blocks: [
        {
          type: "p",
          text: 'Freightafford International Logistics Limited ("FreightAfford International", "we", "us") is the data controller for the personal data described in this policy. We are an independent freight facilitation platform serving exporters, export agents and freight forwarders.',
        },
        {
          type: "p",
          text: "If you have questions about this policy or how we handle your data, contact us using the details at the end of this page.",
        },
      ],
    },
    {
      id: "information-we-collect",
      title: "Information we collect",
      subsections: [
        {
          id: "information-you-give-us",
          title: "Information you give us",
          blocks: [
            {
              type: "list",
              items: [
                "**Account details:** your full name, email address, phone number, password, company name, company address, country and account type (exporter or export agent).",
                "**Business verification (KYC):** your company's legal name, CAC registration number and certificate, Tax Identification Number (TIN) and certificate, NEPC registration and certificate, business address and proof of address, and the letter of authority allowing you to book for the company.",
                "**Director information:** the names and roles of company directors, the type and number of their identity document (NIN, international passport or driver's licence), its expiry date and a copy of the document.",
                "**Shipment details:** freight requests, commodities, ports, container and equipment requirements, shipper, consignee and notify party details, booking amendments and shipping documents.",
                "**Communications:** live chat messages, support emails and anything else you send to our Support Team.",
              ],
            },
          ],
        },
        {
          id: "information-created-as-you-use",
          title: "Information created as you use our services",
          blocks: [
            {
              type: "list",
              items: [
                "Bookings, invoices, payment status and commission records linked to your account.",
                "The dates you accepted our Terms of Service and verification declaration.",
                "The status and review history of your business verification, including reviewer notes.",
                "Technical information needed to run the service securely, such as your IP address when you make requests and the login session stored in your browser.",
              ],
            },
          ],
        },
        {
          id: "information-from-others",
          title: "Information from third parties",
          blocks: [
            {
              type: "p",
              text: "We receive shipment information from shipping lines about bookings made through us, such as booking confirmations, vessel and voyage details, sailing and arrival dates, and container events.",
            },
          ],
        },
      ],
    },
    {
      id: "how-we-use-it",
      title: "How we use your information",
      blocks: [
        { type: "p", text: "We use personal data to:" },
        {
          type: "list",
          items: [
            "Create and secure your account, including verifying your email address with a one-time code.",
            "Verify your business and its directors before you can book shipments, and prevent fraud, impersonation and document falsification.",
            "Quote rates, process freight requests and arrange bookings with shipping lines.",
            "Track your shipments and keep you informed of booking, sailing and arrival updates by email.",
            "Issue invoices, follow up on payments and process commissions.",
            "Respond to your chat messages and support requests.",
            "Meet our legal, tax, accounting and regulatory obligations, and establish or defend legal claims.",
          ],
        },
        {
          type: "p",
          text: "We do not sell your personal data, and we do not use it for advertising.",
        },
      ],
    },
    {
      id: "legal-basis",
      title: "Our legal basis for processing",
      blocks: [
        {
          type: "p",
          text: "We only process personal data where the law allows it. Depending on the activity, we rely on:",
        },
        {
          type: "list",
          items: [
            "**Contract:** processing needed to provide the services you request, such as accounts, quotations, bookings and invoices.",
            "**Legal obligation:** processing required by law, such as keeping financial records and complying with export and customs requirements.",
            "**Legitimate interests:** business verification, fraud prevention, platform security and improving our services, where these interests are not overridden by your rights.",
            "**Consent:** where we ask for it. You can withdraw consent at any time without affecting processing carried out before you withdrew it.",
          ],
        },
      ],
    },
    {
      id: "sharing",
      title: "Who we share your information with",
      blocks: [
        {
          type: "p",
          text: "We share personal data only where needed to provide our services or where required by law:",
        },
        {
          type: "list",
          items: [
            "**Shipping lines** such as Maersk, to arrange, confirm and track your bookings. Shipping lines handle that data under their own privacy policies.",
            "**Service providers** who work on our behalf: cloud hosting (Render and Vercel), database hosting, secure document storage (Cloudinary) and email delivery (Resend). They may only use your data to provide their service to us.",
            "**Authorities and regulators**, including law enforcement, customs and tax authorities, where we are legally required to or where we report suspected fraud as described in our Terms of Service.",
            "**Professional advisers** such as lawyers, auditors and accountants, under a duty of confidentiality.",
            "**A buyer or successor** if our business is reorganised, merged or sold, subject to this policy.",
          ],
        },
        {
          type: "p",
          text: "Within FreightAfford International, access to your verification documents is limited to staff who review accounts or handle your bookings.",
        },
      ],
    },
    {
      id: "international-transfers",
      title: "International data transfers",
      blocks: [
        {
          type: "p",
          text: "Some of our service providers and shipping line partners store or process data outside Nigeria. Where personal data is transferred outside Nigeria, we take the steps required by the Nigeria Data Protection Act 2023 to ensure it remains adequately protected, such as relying on contractual safeguards with the recipient.",
        },
      ],
    },
    {
      id: "security",
      title: "How we protect your information",
      blocks: [
        {
          type: "p",
          text: "We use technical and organisational measures appropriate to the sensitivity of the data, including:",
        },
        {
          type: "list",
          items: [
            "Encrypted connections (HTTPS) between your browser and our servers.",
            "Passwords stored only in hashed form, never in plain text.",
            "Director identity numbers encrypted before they are stored.",
            "Verification documents held as private files that can only be opened through short-lived, access-controlled links.",
            "Role-based access, so staff can only see what their work requires.",
          ],
        },
        {
          type: "p",
          text: "No system is completely secure. If a personal data breach occurs that is likely to put your rights at risk, we will notify the Nigeria Data Protection Commission and affected users as required by law.",
        },
      ],
    },
    {
      id: "retention",
      title: "How long we keep your information",
      blocks: [
        {
          type: "p",
          text: "We keep personal data for as long as your account is active and as long as needed to provide our services. After that, we keep only what we need to meet legal, tax, accounting and regulatory obligations, resolve disputes and enforce our agreements, and then delete or anonymise it.",
        },
        {
          type: "p",
          text: "Booking, invoice and verification records may be kept for several years after your account closes where the law requires it.",
        },
      ],
    },
    {
      id: "your-rights",
      title: "Your rights",
      blocks: [
        {
          type: "p",
          text: "Under the Nigeria Data Protection Act 2023, you have the right to:",
        },
        {
          type: "list",
          items: [
            "Be informed about how your personal data is used.",
            "Access the personal data we hold about you and receive a copy.",
            "Correct personal data that is inaccurate or incomplete.",
            "Ask us to delete your personal data, where we have no legal reason to keep it.",
            "Restrict or object to certain processing, including processing based on legitimate interests.",
            "Receive your data in a commonly used, machine-readable format and have it transferred to another controller.",
            "Withdraw consent where we rely on it.",
            "Lodge a complaint with the Nigeria Data Protection Commission (NDPC).",
          ],
        },
        {
          type: "p",
          text: "You can update most account details from your profile. To exercise any other right, contact us. We may need to confirm your identity first, and we will respond within the time required by law.",
        },
      ],
    },
    {
      id: "cookies",
      title: "Cookies and similar technologies",
      blocks: [
        {
          type: "p",
          text: "We use a single essential cookie to keep you signed in, and temporary browser storage to remember small interface choices during your visit. These are needed for the platform to work and cannot be switched off.",
        },
        {
          type: "p",
          text: "We do not use advertising or tracking cookies. Our website loads fonts from Google Fonts, which receives your IP address when your browser requests them.",
        },
      ],
    },
    {
      id: "children",
      title: "Children's privacy",
      blocks: [
        {
          type: "p",
          text: "Our services are intended for businesses and are not directed at anyone under 18. We do not knowingly collect personal data from children.",
        },
      ],
    },
    {
      id: "changes",
      title: "Changes to this policy",
      blocks: [
        {
          type: "p",
          text: "We may update this policy from time to time. The effective date at the top of this page shows when it was last changed. Where changes are significant, we will let you know by email or through the platform.",
        },
      ],
    },
  ],
};
