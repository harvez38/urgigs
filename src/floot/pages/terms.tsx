import { Link } from "react-router-dom";
import { LegalPage } from "../components/LegalPage";
import { SUPPORT_EMAIL, supportMailto } from "../helpers/support";

export default function TermsPage() {
  const email = <a href={supportMailto("Terms question")}>{SUPPORT_EMAIL}</a>;
  return (
    <LegalPage title="Terms of Service" updated="October 28, 2026">
      <p>
        These terms are an agreement between you and UrGigs ("UrGigs", "we", "us") for your use of urgigs.com and the
        UrGigs app. By creating an account or using UrGigs, you agree to these terms and to our{" "}
        <Link to="/privacy">Privacy Policy</Link>.
      </p>

      <h2>1. What UrGigs is</h2>
      <p>
        UrGigs is an online marketplace. Businesses ("Businesses") post short-term, hourly shifts, and individuals
        ("Workers") choose which shifts to claim. UrGigs provides the platform and processes payments. UrGigs is not
        the employer of any Worker, does not direct or supervise the work, and is not a party to the arrangement
        between a Business and a Worker. Workers decide which shifts to accept and are responsible for their own work.
      </p>

      <h2>2. Eligibility and accounts</h2>
      <ul>
        <li>You must be at least 18 years old and able to form a binding contract.</li>
        <li>Give accurate information and keep it up to date. Use your real legal name for payouts.</li>
        <li>Keep your password private. You are responsible for activity on your account.</li>
        <li>One person or business per account. Do not share or transfer accounts.</li>
      </ul>

      <h2>3. Businesses</h2>
      <ul>
        <li>
          Shift posts must be accurate: role, duties, pay rate, date, time, location and any requirements. Shifts must
          be for lawful work.
        </li>
        <li>You must keep a valid payment card on file to pay for shifts.</li>
        <li>
          You are responsible for providing a safe workplace and for complying with the laws that apply to your
          business and the work performed.
        </li>
        <li>
          After a shift, review the Worker's hours and approve payment promptly. Adjust hours only to reflect time
          actually worked.
        </li>
      </ul>

      <h2>4. Workers</h2>
      <ul>
        <li>Only claim shifts you intend to work, and arrive on time ready to do the work described.</li>
        <li>Use GPS Check-In and Check-Out honestly to record the time you actually worked.</li>
        <li>
          You are responsible for your own taxes. Stripe may issue tax forms (such as a 1099) based on your payouts.
        </li>
      </ul>

      <h2>5. Fees and payments</h2>
      <ul>
        <li>
          <strong>Businesses</strong> pay the Worker's hourly rate for the hours they approve plus a{" "}
          <strong>service fee of 15% of that pay, with a minimum of $3 per Worker per shift</strong>. The fee in effect
          when a shift is posted applies to that shift. The saved card is charged when the Business approves the
          completed shift. Posting a shift is free.
        </li>
        <li>
          <strong>Workers</strong> pay no fees and receive 100% of the approved pay through standard payouts. Optional{" "}
          <strong>Instant Pay</strong> costs 1.5% of the amount cashed out (minimum $0.99), shown before you confirm.
        </li>
        <li>
          Payments are processed by Stripe. Workers receiving payouts must agree to the{" "}
          <a href="https://stripe.com/connect-account/legal" target="_blank" rel="noreferrer">
            Stripe Connected Account Agreement
          </a>
          , which includes the{" "}
          <a href="https://stripe.com/legal/ssa" target="_blank" rel="noreferrer">
            Stripe Services Agreement
          </a>
          . Payout timing is set by Stripe and the Worker's bank; a new account's first payout may take longer.
        </li>
        <li>We may change our fees with notice. Changes do not apply to shifts already approved.</li>
      </ul>

      <h2>6. Hours, disputes and pay reviews</h2>
      <p>
        Pay is based on the hours approved by the Business, which default to the GPS check-in to check-out time
        (counted from the scheduled start and rounded to 15 minutes). If a Business adjusts the hours, the Worker is
        notified and may request a pay review. Either side may flag a dispute about a shift. UrGigs will review the
        available information, such as check-in records, messages and both parties' accounts, and may pay the Worker,
        refund the Business or charge the difference. Our decision on a dispute is final as far as the UrGigs platform
        is concerned. If you dispute a card charge with your bank instead of contacting us first, we may suspend your
        account while it is resolved.
      </p>

      <h2>7. Ratings and content</h2>
      <p>
        Ratings and reviews must be honest and about the shift. Do not post anything false, abusive, discriminatory or
        private about another person. You give UrGigs permission to display the content you add (such as your profile
        and reviews) within the service. We may remove content that breaks these terms.
      </p>

      <h2>8. Prohibited conduct</h2>
      <ul>
        <li>Fraud, fake shifts, fake accounts, or falsifying hours or locations.</li>
        <li>Harassment, discrimination or unsafe behavior toward anyone you meet through UrGigs.</li>
        <li>Arranging to pay or be paid outside UrGigs for shifts you found on UrGigs to avoid fees.</li>
        <li>Posting work that is illegal or requires a license you or the Worker do not hold.</li>
        <li>Interfering with, scraping or attempting to break into the service.</li>
      </ul>

      <h2>9. Verification</h2>
      <p>
        A "verified" badge means a Worker completed UrGigs' verification process at the time it was granted. It is not
        a guarantee of a Worker's identity, skills, conduct or background. Businesses should use their own judgment.
      </p>
      <p>
        <strong>Licensed shifts.</strong> Some categories (such as CNA, LPN, RN and Security Officer) can only be
        claimed by Workers whose license UrGigs has checked against the issuing state agency's public records and that
        is valid through the end of the shift. Workers must keep their licenses current and accurate and must not work
        outside the scope of their license. A license check confirms only what the public record showed at the time;
        Businesses remain responsible for meeting any additional requirements of their own facility, license or
        regulators.
      </p>

      <h2>10. Suspension and closing accounts</h2>
      <p>
        You may close your account at any time by emailing {email}. We may suspend or close accounts that break these
        terms, create risk for other users or UrGigs, or as required by law. Payments owed for completed and approved
        shifts will still be settled.
      </p>

      <h2>11. Disclaimers</h2>
      <p>
        UrGigs is provided "as is" and "as available". We do not guarantee that shifts will be filled, that Workers or
        Businesses will perform as expected, or that the service will be uninterrupted or error-free. To the fullest
        extent allowed by law, we disclaim all implied warranties, including merchantability, fitness for a particular
        purpose and non-infringement.
      </p>

      <h2>12. Limitation of liability</h2>
      <p>
        To the fullest extent allowed by law, UrGigs is not liable for indirect, incidental, special, consequential or
        punitive damages, or for lost profits, arising from your use of UrGigs or from the acts of any Business or
        Worker. Our total liability for any claim is limited to the greater of $100 or the service fees you paid UrGigs
        in the 12 months before the claim.
      </p>

      <h2>13. Indemnity</h2>
      <p>
        You agree to cover UrGigs for claims, losses and costs (including reasonable attorneys' fees) that result from
        your breach of these terms, your shifts or work, or your violation of any law or the rights of another person.
      </p>

      <h2>14. Governing law</h2>
      <p>
        These terms are governed by the laws of the State of Florida, without regard to conflict-of-law rules. Any
        dispute with UrGigs will be resolved in the state or federal courts located in Duval County, Florida, unless
        the law requires otherwise.
      </p>

      <h2>15. Changes to these terms</h2>
      <p>
        We may update these terms. If we make significant changes we will let you know in the app or by email.
        Continuing to use UrGigs after changes take effect means you accept the new terms.
      </p>

      <h2>16. Contact</h2>
      <p>Questions about these terms? Email {email}.</p>
    </LegalPage>
  );
}
