import type { LegalDocument } from "./types";

// Source: FreightAfford_International_Policies_Terms_of_Service.pdf.
// Sections 3, 5, 6, 7, 11 and 12 were the separate Freight Rules; they are
// now part of the Terms, and /freight-rules redirects here.
export const TERMS: LegalDocument = {
  title: "Terms of Service",
  effectiveDate: "2026-12-02",
  intro: [
    "FreightAfford International is an independent freight facilitation platform established to connect freight forwarders, export agents, exporters and small-scale enterprises with global shipping and logistics opportunities. These policies establish transparency, protect commercial interests and define the responsibilities of parties using our services.",
    "By accessing, requesting quotations, submitting bookings or otherwise using FreightAfford International's services, users acknowledge that they have read and agree to these terms, subject to applicable law.",
  ],
  sections: [
    {
      id: "independent-service-provider",
      title: "Independent service provider: non-affiliation disclaimer",
      blocks: [
        {
          type: "p",
          text: "FreightAfford International operates independently and is not owned, controlled, sponsored, endorsed or affiliated with any shipping line, vessel operator or shipping company.",
        },
        {
          type: "p",
          text: "We independently facilitate access to freight opportunities, shipping rates and related logistics services. Users acknowledge that shipping and logistics services are subject to the independent policies, operational decisions and procedures of the relevant shipping lines and service providers.",
        },
        {
          type: "p",
          text: "FreightAfford International shall not be held responsible for operational disruptions, shipping line decisions, vessel delays, cancellations, port congestion, cargo handling issues or other circumstances arising from third-party operations, except to the extent that liability arises from FreightAfford International's own breach, negligence or other conduct for which liability cannot lawfully be excluded.",
        },
      ],
    },
    {
      id: "commodity-declaration",
      title: "Commodity declaration and cargo responsibility",
      blocks: [
        {
          type: "p",
          text: "The responsibility for accurate declaration of commodities, cargo descriptions, quantities, weights, packaging, documentation and compliance with applicable export and import regulations rests with the exporter, freight forwarder or appointed export agent responsible for the shipment.",
        },
        {
          type: "p",
          text: "FreightAfford International does not assume responsibility for the nature, legality, quality, classification or accuracy of commodities declared by users. The exporter, freight forwarder or appointed agent is responsible for consequences arising from false declarations, prohibited or restricted commodities, misrepresentation, regulatory violations or failure to comply with applicable shipping requirements.",
        },
        {
          type: "p",
          text: "FreightAfford International acts as a service facilitator and does not take ownership or custody of commodities.",
        },
      ],
    },
    {
      id: "commission-payment",
      title: "Commission payment policy",
      blocks: [
        {
          type: "p",
          text: "Commission payments are made in accordance with the commission structure and terms agreed with the FreightAfford International Support Team.",
        },
        {
          type: "list",
          items: [
            "Commission becomes payable following the successful sailing of a shipment, subject to the agreed conditions.",
            "All commission arrangements must be confirmed with the Support Team.",
            "Approved commissions shall be processed and paid within **48 hours after the shipment sails**, subject to verification and fulfilment of the agreed conditions.",
          ],
        },
      ],
    },
    {
      id: "confidentiality",
      title: "Confidentiality of freight rates and commercial agreements",
      blocks: [
        {
          type: "p",
          text: "All freight rates, negotiated prices, special offers, customer-specific quotations, commissions and other commercial agreements provided or negotiated through FreightAfford International must be treated as confidential.",
        },
        {
          type: "p",
          text: "Every agreed rate is specific to the customer, shipment, destination, equipment type and commercial arrangement. Rates may vary according to shipment volume, destination, equipment requirements, negotiations and individual commercial arrangements. Users must:",
        },
        {
          type: "list",
          items: [
            "Keep negotiated freight rates and commercial agreements confidential.",
            "Not publish agreed rates on social media, public platforms or other channels without prior authorization.",
            "Not disclose another customer's negotiated rates or commercial terms to unauthorized third parties.",
            "Obtain appropriate authorization before sharing confidential quotations or rate agreements with third parties.",
          ],
        },
        {
          type: "p",
          text: "Unauthorized disclosure, publication or misuse of confidential commercial information may result in suspension of access to FreightAfford International services and other appropriate action.",
        },
      ],
    },
    {
      id: "freight-payment",
      title: "Freight payment, foreign exchange (FX) rates and payment default",
      subsections: [
        {
          id: "fx-payment-basis",
          title: "Foreign exchange payment basis",
          blocks: [
            {
              type: "p",
              text: "Freight payments shall be calculated and settled using the applicable prevailing parallel-market foreign exchange rate communicated and agreed with FreightAfford International at the time of payment, subject to applicable laws and regulations. Customers, exporters, freight forwarders and agents must confirm the applicable exchange rate before making payment.",
            },
          ],
        },
        {
          id: "payment-deadline",
          title: "Freight payment deadline",
          blocks: [
            {
              type: "p",
              text: "All freight charges must be settled within **five (5) calendar days following the shipment sailing date**, unless a different payment arrangement has been expressly approved in writing by FreightAfford International.",
            },
          ],
        },
        {
          id: "payment-delays",
          title: "Consequences of payment delays",
          blocks: [
            {
              type: "p",
              text: "Where freight payment remains outstanding beyond five (5) calendar days without an approved extension or alternative payment arrangement, the responsible shipper, exporter or appointed freight agent shall be financially responsible for additional costs arising directly from the payment delay.",
            },
          ],
        },
        {
          id: "outstanding-freight",
          title: "Responsibility for outstanding freight",
          blocks: [
            {
              type: "p",
              text: "Additional costs may include demurrage, detention, container storage, container transfer or repositioning, port and terminal expenses, administrative fees and other applicable penalties. Such charges must be attributable to the payment delay and supported by applicable records or invoices. The responsible shipper, exporter or freight agent shall ensure timely payment and bear applicable additional costs, subject to law and the agreed commercial terms.",
            },
          ],
        },
      ],
    },
    {
      id: "free-time",
      title: "Free time policy and shipping line responsibility",
      subsections: [
        {
          id: "free-time-application",
          title: "Free time application",
          blocks: [
            {
              type: "p",
              text: "FreightAfford International shall make reasonable efforts to ensure that agreed free time is requested, communicated and applied to the relevant shipment or booking with the shipping line. Actual approval, confirmation, processing and application of free time remain the responsibility of the respective shipping line.",
            },
          ],
        },
        {
          id: "free-time-delays",
          title: "Shipping line delays and application issues",
          blocks: [
            {
              type: "p",
              text: "FreightAfford International shall not be held responsible for delays, failures, system errors, administrative issues, rejections or other problems arising from the shipping line's processing or application of agreed free time.",
            },
          ],
        },
        {
          id: "free-time-refunds",
          title: "Refunds and financial claims",
          blocks: [
            {
              type: "p",
              text: "Requests for compensation, refunds, reimbursements or reversals of charges arising specifically from a shipping line's failure, delay or inability to apply free time should be directed to the responsible shipping line. FreightAfford International shall not be required to refund, reimburse or absorb demurrage, detention, storage or other charges resulting from such shipping line-related issues, except where liability arises from FreightAfford International's own breach or negligence or cannot lawfully be excluded.",
            },
          ],
        },
        {
          id: "free-time-acknowledgement",
          title: "User acknowledgement",
          blocks: [
            {
              type: "p",
              text: "Users acknowledge that FreightAfford International facilitates the request and application process but does not control the shipping line's free time approval or operational systems.",
            },
          ],
        },
      ],
    },
    {
      id: "booking-amendments",
      title: "Booking amendments and associated charges",
      blocks: [
        {
          type: "p",
          text: "All charges arising from booking amendments or modifications shall be borne by the responsible freight forwarder, export agent or exporter requesting or responsible for the amendment. Amendments include:",
        },
        {
          type: "list",
          items: [
            "Change of destination or Port of Discharge (POD).",
            "Change of shipper, consignee or notify party.",
            "Changes in container quantity or equipment size.",
            "Booking splits or consolidations.",
            "Changes to commodity descriptions.",
            "Vessel or sailing amendments.",
            "Documentation amendments and any other modification requested after booking confirmation.",
          ],
        },
        {
          type: "p",
          text: "All applicable amendment fees, shipping line penalties, administrative charges and related expenses shall be the responsibility of the agent or exporter. FreightAfford International shall not be responsible for settling, absorbing or reimbursing such charges. Users should verify all booking details before submission.",
        },
      ],
    },
    {
      id: "fraud-prevention",
      title: "Fraud prevention, document authenticity and KYC compliance",
      blocks: [
        {
          type: "p",
          text: "FreightAfford International maintains a strict position against fraudulent activities, falsification of documents and misrepresentation of customer identities. All users must provide genuine, accurate and verifiable information when registering, requesting bookings or using our services. The following are strictly prohibited:",
        },
        {
          type: "list",
          items: [
            "Submission of forged or falsified documents.",
            "Submission of fake or misleading Know Your Customer (KYC) information.",
            "Use of false company registration documents.",
            "Identity theft or impersonation.",
            "Submission of fraudulent export documents.",
            "Misrepresentation of shipper, exporter, consignee or beneficiary details.",
            "Any attempt to deceive FreightAfford International, shipping lines or other parties involved in a shipment.",
          ],
        },
      ],
      subsections: [
        {
          id: "cancellation-and-suspension",
          title: "Immediate cancellation and suspension",
          blocks: [
            {
              type: "p",
              text: "Where fraudulent documentation, fake KYC, identity misrepresentation or other suspicious activities are identified or reasonably suspected, FreightAfford International reserves the right, subject to applicable law, to:",
            },
            {
              type: "list",
              items: [
                "Immediately suspend the user's access to its services.",
                "Cancel or place the affected booking on hold without prior notice to the exporter, freight forwarder or appointed agent, as applicable.",
                "Reject pending booking requests.",
                "Refuse further business transactions with the offending party.",
                "Report suspected fraudulent activities to relevant authorities or affected service providers where appropriate.",
              ],
            },
          ],
        },
        {
          id: "fraud-financial-responsibility",
          title: "Financial responsibility",
          blocks: [
            {
              type: "p",
              text: "Financial losses, penalties, cancellation charges, documentation expenses or other liabilities arising from fraudulent information or documents supplied by a user shall be the responsibility of the responsible party, subject to applicable law. FreightAfford International may request additional verification documents whenever necessary to establish the authenticity of a user or shipment.",
            },
          ],
        },
      ],
    },
    {
      id: "booking-information",
      title: "Booking information and third-party operations",
      blocks: [
        {
          type: "p",
          text: "Booking information, vessel schedules, transit times, sailing dates, arrival estimates and shipping line updates are subject to confirmation by the relevant shipping line. FreightAfford International does not guarantee vessel schedules or estimated arrival dates provided by third-party carriers.",
        },
        {
          type: "p",
          text: "Users are responsible for ensuring that all shipment details and supporting documents supplied for booking purposes are accurate and complete.",
        },
      ],
    },
    {
      id: "acceptance",
      title: "Acceptance of terms and conditions",
      blocks: [
        {
          type: "p",
          text: "By registering, accessing, requesting quotations, submitting bookings or utilizing FreightAfford International's services, freight forwarders, export agents, exporters and other users acknowledge that they have read, understood and agreed to comply with these policies.",
        },
        {
          type: "p",
          text: "FreightAfford International reserves the right to review, amend or update these terms when necessary. Updated policies shall apply from their stated effective date, subject to applicable law.",
        },
      ],
    },
    {
      id: "booking-validity",
      title: "Booking validity, non-utilization and automatic reallocation",
      subsections: [
        {
          id: "utilization-period",
          title: "Booking utilization period",
          blocks: [
            {
              type: "p",
              text: "Every booking made or secured through FreightAfford International must be utilized within **48 hours of booking confirmation**, unless an alternative period or extension has been expressly approved by the FreightAfford International Support Team.",
            },
          ],
        },
        {
          id: "automatic-reallocation",
          title: "Automatic reallocation",
          blocks: [
            {
              type: "p",
              text: "Where a confirmed booking remains unused, unutilized or unattended beyond the stipulated 48-hour period, FreightAfford International reserves the right to withdraw, reassign or allocate the available booking space or freight opportunity to another customer without further notice to the original requesting agent or exporter.",
            },
          ],
        },
        {
          id: "approved-extension",
          title: "Approved extension",
          blocks: [
            {
              type: "p",
              text: "An extension of up to **three (3) calendar days** may be granted only where expressly approved by the Support Team. The booking must be utilized within the approved extension period.",
            },
          ],
        },
        {
          id: "reallocation-liability",
          title: "No liability for reallocation",
          blocks: [
            {
              type: "p",
              text: "FreightAfford International shall not be responsible for loss of booking space, missed shipment opportunities, inconvenience or commercial losses resulting from a reassignment carried out in accordance with this policy, except where liability cannot lawfully be excluded.",
            },
          ],
        },
        {
          id: "agent-responsibility",
          title: "Responsibility of agents and exporters",
          blocks: [
            {
              type: "p",
              text: "Freight forwarders, export agents and exporters are responsible for ensuring that confirmed bookings are utilized within the stipulated period. Any booking that cannot be utilized within the specified timeframe must be reported to the Support Team before the deadline expires. Failure to communicate or obtain an approved extension may result in automatic reallocation.",
            },
          ],
        },
      ],
    },
    {
      id: "equipment",
      title: "Container and shipping equipment theft, loss or damage",
      subsections: [
        {
          id: "equipment-risk",
          title: "Risk and responsibility for equipment",
          blocks: [
            {
              type: "p",
              text: "FreightAfford International acts as a freight facilitation provider and does not take ownership, possession, custody or control of containers or other shipping equipment supplied or used by a shipping line or equipment provider. Unless otherwise expressly agreed in writing, any booking arranged through FreightAfford International is used at the risk and responsibility of the exporter, shipper and the freight forwarder or agent responsible for the shipment.",
            },
          ],
        },
        {
          id: "equipment-theft",
          title: "Theft, loss or damage",
          blocks: [
            {
              type: "p",
              text: "The exporter, shipper and responsible freight forwarder or agent shall be responsible, as determined by the applicable shipping line or equipment provider and subject to applicable law, for container or equipment theft, disappearance, loss, misdelivery or damage occurring while the equipment is under their custody, control or responsibility.",
            },
          ],
        },
        {
          id: "equipment-charges",
          title: "Equipment charges and financial consequences",
          blocks: [
            {
              type: "p",
              text: "Any valid and properly documented charges, claims, penalties or replacement costs imposed by the shipping line or equipment provider arising from theft, loss or damage of equipment shall be borne by the responsible exporter, shipper or freight forwarder or agent. This applies to all equipment types and sizes, including 20-foot, 40-foot and other containers or shipping equipment.",
            },
          ],
        },
        {
          id: "equipment-our-role",
          title: "FreightAfford International's role",
          blocks: [
            {
              type: "p",
              text: "FreightAfford International is not the owner, custodian or insurer of the equipment and shall not be responsible for equipment theft, loss or damage, or for the resulting charges, except to the extent that the loss or damage is caused by FreightAfford International's own breach, negligence or other conduct for which liability cannot lawfully be excluded.",
            },
          ],
        },
        {
          id: "equipment-acknowledgement",
          title: "User acknowledgement",
          blocks: [
            {
              type: "p",
              text: "By accepting a booking arranged through FreightAfford International, the exporter, shipper and responsible agent acknowledge their responsibility to take appropriate steps to safeguard the equipment and to comply with the shipping line's or equipment provider's equipment-use, return and interchange requirements.",
            },
          ],
        },
      ],
    },
  ],
};
