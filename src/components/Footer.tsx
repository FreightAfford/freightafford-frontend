import { Link } from "react-router";
import { useUser } from "../hooks/useAuthService";
import { CONTACT_EMAIL } from "../utils/contact";
import ContainerRow from "./ContainerRow";
import Logo from "./Logo";

type FooterLink =
  | { label: string; to: string }
  | { label: string; href: string };

// The landing page's services that have a page of their own, each opening
// it in the customer dashboard. Signed-out visitors log in first and are
// sent on to the page afterwards.
const SERVICES = [
  { label: "Sailing Schedules", to: "/app/customer/schedule" },
  { label: "Port Schedules", to: "/app/customer/schedule?view=ports" },
  { label: "Point to Point", to: "/app/customer/schedule?view=routes" },
  { label: "Vessel Schedules", to: "/app/customer/schedule?view=vessel" },
  { label: "Bookings", to: "/app/customer/bookings" },
  { label: "Track & Trace", to: "/app/customer/track" },
];

const linkClass =
  "text-slate-300 transition-colors hover:text-white focus-visible:text-white";

const Footer = () => {
  const { user } = useUser();
  const groups: { title: string; links: FooterLink[] }[] = [
    { title: "Services", links: SERVICES },
    {
      title: "Platform",
      links: user
        ? [{ label: "Go to dashboard", to: `/app/${user.role}` }]
        : [
            { label: "Start booking", to: "/register" },
            { label: "Log in", to: "/login" },
          ],
    },
    {
      title: "Contact",
      links: [{ label: "Talk to our team", href: `mailto:${CONTACT_EMAIL}` }],
    },
    {
      title: "Legal",
      links: [
        { label: "Terms of Service", to: "/terms" },
        { label: "Privacy Policy", to: "/privacy" },
      ],
    },
  ];

  return (
    <footer data-nav-surface="harbour" className="bg-harbour text-white">
      <ContainerRow />

      <div className="max-small-tablet:px-4 max-small-tablet:pt-14 mx-auto max-w-7xl px-8 pt-20 pb-10">
        {/* Wide: brand beside four columns. Tablet: brand above them.
            Phones: two columns. */}
        <div className="max-tablet:grid-cols-4 max-tablet:gap-y-14 max-mobile:grid-cols-2 max-mobile:gap-x-8 max-mobile:gap-y-12 grid grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))] gap-x-12">
          <div className="max-tablet:col-span-4 max-mobile:col-span-2 pr-8">
            <Link to="/" className="inline-flex">
              <Logo className="-ml-3 h-11" />
            </Link>
            <p className="max-tablet:text-base mt-4 max-w-xs text-sm leading-relaxed text-slate-300">
              Check schedules, book shipments and track cargo across major
              shipping lines, all from one platform. Built for Nigerian
              exporters and export agents.
            </p>
            <p className="mt-5 flex items-center gap-2.5 text-xs text-slate-400">
              <span className="bg-live h-2 w-2 shrink-0 rounded-full" />
              Live with Maersk Line. More shipping lines coming soon.
            </p>
          </div>

          {groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h3 className="font-display max-tablet:text-base text-sm font-semibold text-white">
                {group.title}
              </h3>
              <ul className="max-tablet:text-base mt-4 space-y-3 text-sm">
                {group.links.map((link) => (
                  <li key={link.label}>
                    {"to" in link ? (
                      <Link to={link.to} className={linkClass}>
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href} className={linkClass}>
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="max-small-tablet:flex-col max-small-tablet:items-start max-small-tablet:mt-14 mt-20 flex items-center justify-between gap-3 border-t border-white/10 pt-8 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} Freightafford International
            Logistics Limited. All rights reserved.
          </p>
          <p>Independent third-party freight provider.</p>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
