import { Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useAuth } from "../helpers/useAuth";
import { homePathFor } from "../helpers/homePathFor";
import { SUPPORT_EMAIL, supportMailto } from "../helpers/support";
import { Logo } from "../components/Logo";
import { Button } from "../components/Button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/Accordion";
import styles from "./_index.module.css";

const HIRE = "/login?mode=register&role=business";
const WORK = "/login?mode=register&role=worker";

const businessSteps = [
  { icon: "📝", title: "Post a shift", text: "Add the role, pay rate, date, time and address. Need a crew? Ask for up to 20 workers at once." },
  { icon: "🙋", title: "A worker claims it", text: "Local workers see it right away. You get a notification the moment a spot is filled." },
  { icon: "📍", title: "They clock in on site", text: "Workers check in and out with GPS, so you see when they arrived and how long they worked." },
  { icon: "✓", title: "Review & pay", text: "Confirm the hours and approve. Your card is charged only then — pay plus a 15% service fee." },
];

const workerSteps = [
  { icon: "🏦", title: "Set up payouts", text: "Connect your bank or debit card through Stripe once. It takes about 5 minutes." },
  { icon: "🔍", title: "Find a gig", text: "Browse open shifts near you, see the hourly rate and total pay, and claim the ones you want." },
  { icon: "📍", title: "Check in and out", text: "Tap GPS Check-In when you arrive and GPS Check-Out when you're done. Your hours are tracked for you." },
  { icon: "💵", title: "Get paid", text: "Once the business approves, your pay is on its way. Keep 100% — or cash out in minutes with Instant Pay." },
];

const features = [
  { icon: "📍", title: "GPS time tracking", text: "Check-in and check-out are recorded on site. Pay is based on the hours actually worked." },
  { icon: "⚖️", title: "Fair pay reviews", text: "If an employer changes the hours, the worker is told and can ask UrGigs to review it." },
  { icon: "⭐", title: "Two-way ratings", text: "After every paid shift, both sides rate each other, so good workers and good businesses stand out." },
  { icon: "🛡️", title: "Verified workers", text: "Workers can submit for verification and earn a verified badge employers can see." },
  { icon: "🔒", title: "Payments by Stripe", text: "Cards and bank details are handled by Stripe. UrGigs never sees or stores them." },
  { icon: "👥", title: "Hire a whole crew", text: "One posting can fill up to 20 spots — perfect for events, inventory days and rushes." },
];

const faqs = [
  {
    q: "When is my card charged?",
    a: "Only after the shift is done and you tap Review & Pay. You're charged the worker's pay for the hours you approve plus a 15% service fee (minimum $3 per worker). Posting a shift is free.",
  },
  {
    q: "Do workers pay anything?",
    a: "No. Workers keep 100% of their pay. The only optional fee is Instant Pay (1.5%, minimum $0.99) for workers who want their money in minutes instead of waiting for a standard payout.",
  },
  {
    q: "How fast do workers get paid?",
    a: "Standard payouts are free and usually arrive in about 2 business days after the business approves the shift. Stripe may hold a brand-new account's very first payout for up to about 7 days. With Instant Pay to a debit card, money arrives in minutes.",
  },
  {
    q: "What if the hours are wrong?",
    a: "The business can adjust hours in 15-minute steps before paying — for example if a worker forgot to check out. The worker is notified, and if they disagree they can tap Report pay issue on their Earnings page and UrGigs will review it.",
  },
  {
    q: "What kind of work is on UrGigs?",
    a: "Hourly, short-term shifts: events and catering, restaurants and hospitality, warehouse and moving, retail, cleaning and more.",
  },
  {
    q: "Is my information safe?",
    a: "Yes. Card numbers, bank accounts and identity details go directly to Stripe, a payment company used by millions of businesses. UrGigs never stores them.",
  },
];

export default function WelcomePage() {
  const { authState } = useAuth();

  // Signed-in users go straight to the app. While the session is still loading (and when pre-rendered
  // for search engines and link previews) we show the landing page, so crawlers see real content.
  if (authState.type === "authenticated") return <Navigate to={homePathFor(authState.user)} replace />;

  return (
    <div className={styles.page}>
      <Helmet>
        <title>UrGigs — Shifts filled fast. Workers paid fast.</title>
        <meta
          name="description"
          content="UrGigs connects businesses that need extra hands with local workers ready to pick up hourly shifts. Workers keep 100% of their pay."
        />
        <link rel="canonical" href="https://urgigs.com/" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="UrGigs" />
        <meta property="og:url" content="https://urgigs.com/" />
        <meta property="og:title" content="UrGigs — Shifts filled fast. Workers paid fast." />
        <meta
          property="og:description"
          content="Jacksonville businesses post hourly shifts. Local workers claim them, clock in with GPS and keep 100% of their pay."
        />
        <meta property="og:image" content="https://urgigs.com/_cdn/static/2fb33a0d-a031-4984-a375-874b20cf96d6.png" />
        <meta property="og:image:width" content="1024" />
        <meta property="og:image:height" content="1024" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://urgigs.com/_cdn/static/2fb33a0d-a031-4984-a375-874b20cf96d6.png" />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "UrGigs",
            url: "https://urgigs.com/",
            logo: "https://urgigs.com/_cdn/static/2fb33a0d-a031-4984-a375-874b20cf96d6.png",
            email: "urgigshelp@gmail.com",
            areaServed: "Jacksonville, FL",
            description: "On-demand hourly shift marketplace connecting local businesses with workers.",
          })}
        </script>
      </Helmet>

      <header className={styles.nav}>
        <div className={styles.navInner}>
          <Logo size="sm" />
          <nav className={styles.navLinks}>
            <a href="#how" className={styles.navLink}>How it works</a>
            <Link to="/guide" className={styles.navLink}>Guide</Link>
            <Button asChild size="sm" variant="outline">
              <Link to="/login">Sign in</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.heroText}>
            <p className={styles.eyebrow}>On-demand shift work</p>
            <h1 className={styles.headline}>
              Shifts filled fast.
              <br />
              <span className={styles.amber}>Workers paid fast.</span>
            </h1>
            <p className={styles.lede}>
              UrGigs connects businesses that need extra hands with local workers ready to pick up a shift — events,
              hospitality, warehouse and more.
            </p>
            <div className={styles.ctas}>
              <Button asChild size="lg">
                <Link to={HIRE}>🏢 I want to Hire</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to={WORK}>💼 I want to Work</Link>
              </Button>
            </div>
            <p className={styles.trust}>🔒 Payments secured by Stripe · Workers never pay a fee</p>
          </div>

          <div className={styles.mock} aria-hidden="true">
            <div className={styles.mockCard}>
              <div className={styles.mockHead}>
                <div>
                  <p className={styles.mockTitle}>Event Server</p>
                  <p className={styles.mockSub}>Riverside Catering · Events</p>
                </div>
                <span className={styles.mockBadge}>Open</span>
              </div>
              <p className={styles.mockDesc}>Serve drinks and appetizers at a 200-guest wedding reception.</p>
              <div className={styles.mockChips}>
                <span>Black attire</span>
                <span>2 of 4 spots left</span>
              </div>
              <div className={styles.mockMeta}>
                <span>📍 Downtown · 🕐 6h</span>
                <span className={styles.mockRate}>
                  $18<small>/hr</small>
                </span>
              </div>
              <div className={styles.mockWhen}>
                <span>Sat · 5:00 PM – 11:00 PM</span>
                <span className={styles.mockTotal}>$108.00</span>
              </div>
              <span className={styles.mockButton}>🎯 Claim a Spot</span>
            </div>
            <div className={styles.mockToast}>✅ Shift Filled! Maria claimed your Event Server shift.</div>
          </div>
        </section>

        <section id="how" className={styles.section}>
          <p className={styles.eyebrow}>How it works</p>
          <h2 className={styles.h2}>Four steps, both sides</h2>
          <div className={styles.columns}>
            <div className={styles.column}>
              <h3 className={styles.columnTitle}>🏢 For businesses</h3>
              <ol className={styles.steps}>
                {businessSteps.map((s, i) => (
                  <li key={s.title} className={styles.step}>
                    <span className={styles.stepNum}>{i + 1}</span>
                    <div>
                      <p className={styles.stepTitle}>
                        {s.icon} {s.title}
                      </p>
                      <p className={styles.stepText}>{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className={styles.column}>
              <h3 className={styles.columnTitle}>💼 For workers</h3>
              <ol className={styles.steps}>
                {workerSteps.map((s, i) => (
                  <li key={s.title} className={styles.step}>
                    <span className={styles.stepNum}>{i + 1}</span>
                    <div>
                      <p className={styles.stepTitle}>
                        {s.icon} {s.title}
                      </p>
                      <p className={styles.stepText}>{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <p className={styles.guideNote}>
            Want the full walkthrough? <Link to="/guide" className={styles.inlineLink}>Read the step-by-step guide →</Link>
          </p>
        </section>

        <section className={styles.section}>
          <p className={styles.eyebrow}>Pricing</p>
          <h2 className={styles.h2}>Simple and upfront</h2>
          <div className={styles.prices}>
            <div className={styles.price}>
              <p className={styles.priceWho}>Workers</p>
              <p className={styles.priceBig}>Free</p>
              <p className={styles.priceText}>Keep 100% of your hourly pay. No sign-up fee, no monthly fee.</p>
            </div>
            <div className={`${styles.price} ${styles.priceFeatured}`}>
              <p className={styles.priceWho}>Businesses</p>
              <p className={styles.priceBig}>
                Pay + <span className={styles.amber}>15%</span>
              </p>
              <p className={styles.priceText}>
                Minimum $3 per worker. Charged only after you approve a completed shift. Posting is free. Example: 6
                hours at $18/hr = $108 + $16.20 fee.
              </p>
            </div>
            <div className={styles.price}>
              <p className={styles.priceWho}>Instant Pay (optional)</p>
              <p className={styles.priceBig}>1.5%</p>
              <p className={styles.priceText}>
                Minimum $0.99. Workers who want their money in minutes can cash out to a debit card.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <p className={styles.eyebrow}>Why UrGigs</p>
          <h2 className={styles.h2}>Built for real shifts</h2>
          <div className={styles.features}>
            {features.map((f) => (
              <div key={f.title} className={styles.feature}>
                <span className={styles.featureIcon}>{f.icon}</span>
                <p className={styles.featureTitle}>{f.title}</p>
                <p className={styles.featureText}>{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={`${styles.section} ${styles.narrow}`}>
          <p className={styles.eyebrow}>FAQ</p>
          <h2 className={styles.h2}>Common questions</h2>
          <Accordion type="single" collapsible>
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={`q${i}`}>
                <AccordionTrigger>{f.q}</AccordionTrigger>
                <AccordionContent>{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <section className={styles.final}>
          <h2 className={styles.finalTitle}>Ready when you are.</h2>
          <p className={styles.lede}>Create a free account in under a minute.</p>
          <div className={styles.ctas}>
            <Button asChild size="lg">
              <Link to={HIRE}>🏢 I want to Hire</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to={WORK}>💼 I want to Work</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <Logo size="sm" />
        <div className={styles.footerLinks}>
          <Link to="/guide">How to use UrGigs</Link>
          <Link to="/login">Sign in</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
          <a href={supportMailto("UrGigs question")}>{SUPPORT_EMAIL}</a>
        </div>
        <p className={styles.copy}>© {new Date().getFullYear()} UrGigs</p>
      </footer>
    </div>
  );
}
