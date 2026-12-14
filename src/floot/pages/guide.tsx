import { ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../helpers/useAuth";
import { homePathFor } from "../helpers/homePathFor";
import { SUPPORT_EMAIL, supportMailto } from "../helpers/support";
import { useCategories } from "../helpers/useAppData";
import { Logo } from "../components/Logo";
import { Button } from "../components/Button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/Tabs";
import styles from "./guide.module.css";

type Step = { title: string; body: ReactNode };
type Part = { heading: string; where?: string; steps: Step[] };

const B = ({ children }: { children: ReactNode }) => <strong className={styles.ui}>{children}</strong>;

const businessGuide = (licensed: boolean): Part[] => [
  {
    heading: "1. Get set up",
    steps: [
      {
        title: "Create your business account",
        body: (
          <>
            On the home page tap <B>I want to Hire</B>. Enter your name, company name, email and a password.
          </>
        ),
      },
      {
        title: "Add a payment card",
        body: (
          <>
            Go to <B>Profile</B> (bottom bar) → <B>Payment Methods</B> → <B>Add Payment Method</B>. Your card is saved
            securely by Stripe. Nothing is charged until you approve a completed shift.
          </>
        ),
      },
    ],
  },
  {
    heading: "2. Post a shift",
    where: "Bottom bar → Post",
    steps: [
      {
        title: "Fill in the details",
        body: (
          <>
            Tap <B>Post</B> or <B>+ Post a New Shift</B>. Add a clear title (for example "Event Server"), a description,
            category, hourly rate, date, start and end time, and the address.{" "}
            {licensed ? (
              <>
                Hiring a CNA, LPN, RN or security officer? Pick the matching <B>licensed category</B>, and only workers
                with a verified license can claim it. Childcare can't be posted.
              </>
            ) : (
              <>Licensed roles (CNA, LPN, RN, security officers) are coming soon. Childcare can't be posted.</>
            )}
          </>
        ),
      },
      {
        title: "Choose how many workers",
        body: (
          <>
            Set <B>Workers Needed</B> to fill several spots with one posting (up to 20). Each worker claims their own
            spot.
          </>
        ),
      },
      {
        title: "Add requirements",
        body: <>List anything workers need to know, like "Black attire" or "Able to lift 50 lbs".</>,
      },
      {
        title: "Last-minute is OK",
        body: (
          <>
            Workers can claim a shift until it's <B>halfway over</B>, so you can still fill a no-show or a sudden rush.
            Posting earlier gives you more workers to choose from. The form shows your estimated cost, including the 15%
            service fee (minimum $3 per worker).
          </>
        ),
      },
    ],
  },
  {
    heading: "3. Track the shift",
    where: "Bottom bar → Shifts",
    steps: [
      {
        title: "Active",
        body: <>Shifts that are open, claimed or in progress. You get a notification 🔔 when a worker claims a spot and when they check in.</>,
      },
      {
        title: "Approve",
        body: <>Shifts the worker has checked out of. These are waiting for you to review and pay.</>,
      },
      {
        title: "Past",
        body: <>Shifts you've paid, for your records.</>,
      },
    ],
  },
  {
    heading: "4. Review & pay",
    where: "Shifts → Approve",
    steps: [
      {
        title: "Check the hours",
        body: (
          <>
            Tap <B>✓ Review & Pay</B>. You'll see the scheduled time, check-in, check-out and the clocked hours (rounded
            to 15 minutes).
          </>
        ),
      },
      {
        title: "Adjust if needed",
        body: (
          <>
            Use <B>−</B> and <B>+</B> to change the hours in 15-minute steps, for example if the worker forgot to check
            out or stayed late. The worker is told about any change.
          </>
        ),
      },
      {
        title: "Approve",
        body: (
          <>
            Tap <B>✓ Pay</B>. Your card is charged the worker's pay plus the 15% service fee (minimum $3), and the
            worker's pay is sent to them.
          </>
        ),
      },
      {
        title: "Something went wrong?",
        body: (
          <>
            Tap <B>🚩 Flag Dispute</B> instead of paying. UrGigs reviews it and either pays the worker or refunds you.
          </>
        ),
      },
    ],
  },
  {
    heading: "5. Rate and rehire",
    steps: [
      {
        title: "Leave a rating",
        body: (
          <>
            After paying, tap <B>Rate →</B> on the banner at the top of Shifts and give 1–5 stars.
          </>
        ),
      },
      {
        title: "Find workers you like",
        body: (
          <>
            Open <B>Discover</B> to browse verified workers, their skills, ratings and completed gigs.
          </>
        ),
      },
    ],
  },
];

const workerGuide = (licensed: boolean): Part[] => [
  {
    heading: "1. Get set up",
    steps: [
      {
        title: "Create your worker account",
        body: (
          <>
            On the home page tap <B>I want to Work</B>. Enter your name, email and a password.
          </>
        ),
      },
      {
        title: "Set up payouts (do this first)",
        body: (
          <>
            Go to <B>Earnings</B> → <B>Direct Payouts</B> → <B>Set up</B>. Stripe asks for your legal name, date of
            birth, address, SSN and the bank account or debit card to pay you. Choose <B>Individual</B> as the business
            type. When you're done, tap <B>Return to UrGigs</B>. You'll see <B>✓ Payouts active via Stripe</B>.
          </>
        ),
      },
      {
        title: "Complete your profile",
        body: (
          <>
            Go to <B>Profile</B> and add your skills, hourly range, availability and a short bio. Tap{" "}
            <B>Submit Background Check</B> to get a verified badge that helps you stand out.
          </>
        ),
      },
      ...(licensed
        ? [
            {
              title: "Licensed? Add your license",
              body: (
          <>
            CNAs, LPNs, RNs and Class D security officers: in <B>Profile</B> → <B>🪪 Professional Licenses</B>, tap{" "}
            <B>+ Add</B> and enter your Florida license number and expiration date. UrGigs checks it against the state's
            public records (usually within 1 business day). Once it shows <B>✓ Verified</B>, you can claim shifts marked{" "}
            <B>🪪 license required</B>.
          </>
              ),
            },
          ]
        : []),
    ],
  },
  {
    heading: "2. Find and claim a gig",
    where: "Bottom bar → Find Gigs",
    steps: [
      {
        title: "Browse",
        body: <>Search by title, company or location, or tap a category. Each card shows the hourly rate and total pay.</>,
      },
      {
        title: "Open a shift",
        body: <>Tap a card to see the date and time, address, description and requirements.</>,
      },
      {
        title: "Claim it",
        body: (
          <>
            Tap <B>🎯 Claim This Shift</B> (or <B>🎯 Claim a Spot</B> for crews). It moves to <B>My Schedule</B> and the
            business is notified.
          </>
        ),
      },
    ],
  },
  {
    heading: "3. Work the shift",
    where: "Find Gigs → My Schedule",
    steps: [
      {
        title: "Check in when you arrive",
        body: (
          <>
            Tap <B>📍 GPS Check-In</B> and allow location if your phone asks. Your paid time starts at the scheduled
            start, even if you check in early. If you picked up a shift that had already started, it starts when you
            check in.
          </>
        ),
      },
      {
        title: "Check out when you're done",
        body: (
          <>
            Tap <B>📍 GPS Check-Out</B>. Your hours are calculated in 15-minute steps and sent to the business for
            approval.
          </>
        ),
      },
      {
        title: "Problem on the job?",
        body: (
          <>
            Tap <B>🚩 Flag Dispute</B> on the shift and describe what happened. UrGigs will review it.
          </>
        ),
      },
    ],
  },
  {
    heading: "4. Get paid",
    where: "Bottom bar → Earnings",
    steps: [
      {
        title: "Standard payout (free)",
        body: (
          <>
            After the business approves, your pay goes to your bank automatically, usually in about 2 business days.
            Your very first payout can take up to about 7 days while Stripe sets up your account. You keep 100%.
          </>
        ),
      },
      {
        title: "Instant Pay (optional)",
        body: (
          <>
            Want it now? Add a <B>debit card</B> as a payout method (tap <B>Stripe</B> on Earnings), then use the{" "}
            <B>Instant Pay</B> card to cash out in minutes. Fee: 1.5%, minimum $0.99.
          </>
        ),
      },
      {
        title: "Hours look wrong?",
        body: (
          <>
            If the business changed your hours, you'll get a notification. Tap <B>Report pay issue</B> next to that
            shift in Earnings and UrGigs will review it.
          </>
        ),
      },
      {
        title: "Rate the business",
        body: (
          <>
            After you're paid, tap <B>Rate →</B> on the banner in Find Gigs.
          </>
        ),
      },
    ],
  },
];

function GuideParts({ parts }: { parts: Part[] }) {
  return (
    <div className={styles.parts}>
      {parts.map((part) => (
        <section key={part.heading} className={styles.part}>
          <div className={styles.partHead}>
            <h2 className={styles.partTitle}>{part.heading}</h2>
            {part.where && <span className={styles.where}>{part.where}</span>}
          </div>
          <ol className={styles.steps}>
            {part.steps.map((step) => (
              <li key={step.title} className={styles.step}>
                <p className={styles.stepTitle}>{step.title}</p>
                <p className={styles.stepBody}>{step.body}</p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

export default function GuidePage() {
  const { authState } = useAuth();
  const categories = useCategories();
  const licensed = categories.data?.licensedEnabled ?? false;
  const [params, setParams] = useSearchParams();
  const signedIn = authState.type === "authenticated";
  const defaultTab =
    params.get("role") === "worker" || (signedIn && authState.user.accountType === "worker") ? "worker" : "business";
  const tab = params.get("role") === "worker" || params.get("role") === "business" ? params.get("role")! : defaultTab;
  const backTo = signedIn ? homePathFor(authState.user) : "/";

  return (
    <div className={styles.page}>
      <Helmet>
        <title>How to use UrGigs · Guide</title>
        <meta
          name="description"
          content="Step-by-step guide to UrGigs for businesses and workers: post or claim shifts, GPS check-in, approving hours and getting paid."
        />
        <link rel="canonical" href="https://urgigs.com/guide" />
      </Helmet>

      <header className={styles.top}>
        <Link to={backTo} className={styles.back}>
          <ArrowLeft size={18} /> {signedIn ? "Back to the app" : "Home"}
        </Link>
        <Logo size="sm" />
      </header>

      <main className={styles.main}>
        <p className={styles.eyebrow}>Guide</p>
        <h1 className={styles.title}>How to use UrGigs</h1>
        <p className={styles.lede}>Step-by-step help for every screen. Pick your side.</p>

        <Tabs value={tab} onValueChange={(v) => setParams({ role: v }, { replace: true })}>
          <TabsList className={styles.tabs}>
            <TabsTrigger value="business">🏢 I'm hiring</TabsTrigger>
            <TabsTrigger value="worker">💼 I'm working</TabsTrigger>
          </TabsList>
          <TabsContent value="business">
            <GuideParts parts={businessGuide(licensed)} />
          </TabsContent>
          <TabsContent value="worker">
            <GuideParts parts={workerGuide(licensed)} />
          </TabsContent>
        </Tabs>

        <section className={styles.help}>
          <p className={styles.helpTitle}>Still stuck?</p>
          <p className={styles.helpText}>
            Email us at{" "}
            <a href={supportMailto("UrGigs help")} className={styles.link}>
              {SUPPORT_EMAIL}
            </a>{" "}
            and we'll get back to you.
          </p>
          {!signedIn && (
            <div className={styles.ctas}>
              <Button asChild>
                <Link to="/login?mode=register&role=business">🏢 I want to Hire</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/login?mode=register&role=worker">💼 I want to Work</Link>
              </Button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
