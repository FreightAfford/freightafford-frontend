import { ChevronDown, Mail } from "lucide-react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import type { LegalBlock, LegalDocument } from "../../content/legal/types";
import cn from "../../utils/cn";
import { CONTACT_EMAIL } from "../../utils/contact";
import { scrollToSection } from "../../utils/scroll";
import Footer from "../Footer";
import NavBar from "../NavBar";

// How far below the top of the window a section must reach to count as the
// one being read: the 64px navbar plus some breathing room.
const READING_LINE = 120;

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));

// Turns **phrase** into bold text.
const RichText = ({ text }: { text: string }) => (
  <>
    {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
      i % 2 ? (
        <strong key={i} className="font-semibold text-slate-900">
          {part}
        </strong>
      ) : (
        <Fragment key={i}>{part}</Fragment>
      ),
    )}
  </>
);

const Blocks = ({ blocks }: { blocks: LegalBlock[] }) => (
  <div className="space-y-4">
    {blocks.map((block, i) =>
      block.type === "p" ? (
        <p key={i}>
          <RichText text={block.text} />
        </p>
      ) : (
        <ul key={i} className="space-y-2.5 pl-1">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3">
              <span
                aria-hidden="true"
                className="bg-brand mt-[0.6875rem] h-1.5 w-1.5 shrink-0 rounded-full"
              />
              <span>
                <RichText text={item} />
              </span>
            </li>
          ))}
        </ul>
      ),
    )}
  </div>
);

// The id of the section currently under the reading line.
const useActiveSection = (ids: string[]) => {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const update = () => {
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= READING_LINE) current = id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ids]);

  return active;
};

const Contents = ({
  doc,
  active,
  onNavigate,
}: {
  doc: LegalDocument;
  active?: string;
  onNavigate?: () => void;
}) => (
  <ol className="space-y-0.5">
    {doc.sections.map((section, i) => (
      <li key={section.id}>
        <a
          href={`#${section.id}`}
          aria-current={active === section.id ? "location" : undefined}
          onClick={(event) => {
            event.preventDefault();
            onNavigate?.();
            history.replaceState(history.state, "", `#${section.id}`);
            // Wait a frame so a closing fold-out has left the layout first.
            requestAnimationFrame(() => scrollToSection(section.id));
          }}
          className={cn(
            "flex gap-2.5 rounded-md px-3 py-1.5 text-sm leading-snug transition-colors",
            active === section.id
              ? "bg-brand/10 text-harbour font-medium"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
          )}
        >
          <span className="w-5 shrink-0 text-slate-400 tabular-nums">
            {i + 1}.
          </span>
          <span className="first-letter:uppercase">{section.title}</span>
        </a>
      </li>
    ))}
  </ol>
);

const LegalPage = ({
  doc,
  related,
}: {
  doc: LegalDocument;
  related: { label: string; to: string };
}) => {
  const sectionIds = useMemo(() => doc.sections.map((s) => s.id), [doc]);
  const active = useActiveSection(sectionIds);
  const [contentsOpen, setContentsOpen] = useState(false);
  const contentsRef = useRef<HTMLElement>(null);

  // Keep the highlighted entry visible when the list is taller than the window.
  useEffect(() => {
    const list = contentsRef.current;
    const link = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !link) return;
    const top =
      link.getBoundingClientRect().top -
      list.getBoundingClientRect().top +
      list.scrollTop;
    const bottom = top + link.offsetHeight;
    if (top < list.scrollTop || bottom > list.scrollTop + list.clientHeight) {
      list.scrollTo({ top: top - list.clientHeight / 2 });
    }
  }, [active]);

  useEffect(() => {
    const previous = document.title;
    document.title = `${doc.title} | FreightAfford`;
    return () => {
      document.title = previous;
    };
  }, [doc.title]);

  return (
    <div className="min-h-screen bg-white">
      <NavBar />

      <header className="bg-mist border-b border-slate-200/70">
        <div className="max-small-tablet:px-4 max-small-tablet:py-12 mx-auto max-w-7xl px-8 py-16">
          <p className="text-brand text-sm font-semibold tracking-wide uppercase">
            Legal
          </p>
          <h1 className="text-harbour mt-3 text-4xl font-bold tracking-tight">
            {doc.title}
          </h1>
          <p className="mt-3 text-slate-600">
            Effective {formatDate(doc.effectiveDate)}
          </p>
        </div>
      </header>

      <div className="max-small-tablet:px-4 max-small-tablet:py-10 mx-auto max-w-7xl px-8 py-16">
        <div className="max-small-tablet:block grid grid-cols-[16rem_minmax(0,1fr)] gap-16">
          {/* Contents: a sticky list beside the text, a fold-out on phones. */}
          <aside className="max-small-tablet:hidden">
            <nav
              ref={contentsRef}
              aria-label="On this page"
              // Scrolls on short screens without showing a scrollbar; the
              // list follows the section being read.
              className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <p className="font-display mb-3 px-3 text-sm font-semibold text-slate-900">
                On this page
              </p>
              <Contents doc={doc} active={active} />
            </nav>
          </aside>

          <div className="max-small-tablet:block hidden">
            <button
              type="button"
              onClick={() => setContentsOpen((open) => !open)}
              aria-expanded={contentsOpen}
              aria-controls="legal-contents"
              className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-left font-medium text-slate-900"
            >
              On this page
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "h-5 w-5 text-slate-500 transition-transform",
                  contentsOpen && "rotate-180",
                )}
              />
            </button>
            {contentsOpen && (
              <nav
                id="legal-contents"
                aria-label="On this page"
                className="mt-2 rounded-lg border border-slate-200 p-2"
              >
                <Contents doc={doc} onNavigate={() => setContentsOpen(false)} />
              </nav>
            )}
          </div>

          <article className="max-small-tablet:mt-10 max-w-3xl leading-relaxed text-slate-700">
            <div className="space-y-4 text-lg text-slate-600">
              {doc.intro.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {doc.sections.map((section, i) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="mt-12 scroll-mt-24 border-t border-slate-200 pt-10"
              >
                <h2
                  id={`${section.id}-title`}
                  className="text-harbour flex gap-3 text-2xl font-bold tracking-tight"
                >
                  <span className="text-brand tabular-nums">{i + 1}.</span>
                  <span className="first-letter:uppercase">
                    {section.title}
                  </span>
                </h2>

                {section.blocks && (
                  <div className="mt-5">
                    <Blocks blocks={section.blocks} />
                  </div>
                )}

                {section.subsections?.map((sub, j) => (
                  <div key={sub.id} id={sub.id} className="mt-8 scroll-mt-24">
                    <h3 className="text-lg font-semibold text-slate-900">
                      <span className="mr-2 text-slate-400 tabular-nums">
                        {i + 1}.{j + 1}
                      </span>
                      {sub.title}
                    </h3>
                    <div className="mt-3">
                      <Blocks blocks={sub.blocks} />
                    </div>
                  </div>
                ))}
              </section>
            ))}

            <div className="bg-mist max-medium-mobile:p-6 mt-16 rounded-2xl p-8">
              <h2 className="text-harbour text-xl font-bold">
                Questions about this page?
              </h2>
              <p className="mt-2 text-slate-600">
                Contact the FreightAfford International Support Team and we'll
                get back to you.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-brand inline-flex items-center gap-2 font-medium break-all hover:underline"
                >
                  <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />
                  {CONTACT_EMAIL}
                </a>
                <Link
                  to={related.to}
                  className="font-medium text-slate-700 hover:text-slate-950 hover:underline"
                >
                  {related.label}
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default LegalPage;
