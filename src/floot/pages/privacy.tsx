import { LegalPage } from "../components/LegalPage";
import { SUPPORT_EMAIL, supportMailto } from "../helpers/support";

export default function PrivacyPage() {
  const email = <a href={supportMailto("Privacy question")}>{SUPPORT_EMAIL}</a>;
  return (
    <LegalPage title="Privacy Policy" updated="October 28, 2026">
      <p>
        UrGigs ("UrGigs", "we", "us") runs urgigs.com, a marketplace where businesses post hourly shifts and workers
        claim them. This policy explains what information we collect, how we use it, who we share it with and how we
        protect it.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong>Account information:</strong> name, email address, phone number (optional), password (stored only as
          a secure hash) and whether you use UrGigs as a business or a worker.
        </li>
        <li>
          <strong>Profile information:</strong> for businesses, company name and details; for workers, skills, hourly
          range, availability, experience, bio and verification status.
        </li>
        <li>
          <strong>Shift information:</strong> shifts you post or claim, check-in and check-out times, hours approved,
          disputes, pay reviews, ratings and reviews.
        </li>
        <li>
          <strong>Location:</strong> when a worker taps GPS Check-In, we record the device's location at that moment
          (if the worker allows it) so the business can confirm the worker arrived on site. We do not track location at
          any other time.
        </li>
        <li>
          <strong>Payment information:</strong> card numbers, bank accounts, Social Security numbers and identity
          details are entered directly with our payment processor, Stripe. UrGigs does not receive or store them. We
          keep only references Stripe gives us (such as a customer or account ID, card brand and last four digits) and
          the amounts of payments and payouts.
        </li>
        <li>
          <strong>Messages you send us:</strong> anything you include when you email support.
        </li>
        <li>
          <strong>Technical information:</strong> basic logs such as IP address, browser type and the time of requests,
          used to keep the service running and secure.
        </li>
        <li>
          <strong>Site usage:</strong> which pages of urgigs.com are visited, the website that linked you to us (for
          example Facebook or Google), whether you use a phone or computer, and a random ID stored in your browser so
          repeat visits are counted once. We use this only to understand how people find and use UrGigs. It is kept on
          our own systems, not shared with advertising or analytics companies, and is linked to your account only while
          you are signed in.
        </li>
      </ul>

      <h2>How we use information</h2>
      <ul>
        <li>To create and run your account and show your profile to the other side of a shift.</li>
        <li>To post, match, track and pay for shifts, including charging businesses and paying workers.</li>
        <li>To send notifications about your shifts, payments and account.</li>
        <li>To review disputes and pay issues, verify workers and prevent fraud or misuse.</li>
        <li>To provide support, improve UrGigs and meet legal obligations.</li>
      </ul>
      <p>We do not sell your personal information, and we do not use it for third-party advertising.</p>

      <h2>Who we share information with</h2>
      <ul>
        <li>
          <strong>Other users:</strong> when a worker claims a shift, the business sees the worker's name, profile,
          ratings, check-in/check-out times and check-in location. Workers see the business's name, shift details and
          address.
        </li>
        <li>
          <strong>Stripe:</strong> to process payments, verify identities and send payouts. Stripe's use of your
          information is covered by the{" "}
          <a href="https://stripe.com/privacy" target="_blank" rel="noreferrer">
            Stripe Privacy Policy
          </a>
          .
        </li>
        <li>
          <strong>Service providers:</strong> companies that host our app and database on our behalf, under
          obligations to protect the data.
        </li>
        <li>
          <strong>Legal reasons:</strong> when required by law, or to protect the rights, safety and property of our
          users, the public or UrGigs.
        </li>
        <li>
          <strong>Business transfers:</strong> if UrGigs is sold or merged, information may transfer to the new owner
          under this policy.
        </li>
      </ul>

      <h2>How we protect information</h2>
      <p>
        All traffic to urgigs.com is encrypted with HTTPS. Passwords are stored as one-way hashes. Payment and identity
        details are handled by Stripe, which is certified to PCI Service Provider Level 1. Access to our database is
        limited to the people who run UrGigs. No system is perfectly secure, but we work to protect your information
        and will notify you as required by law if a breach affects you.
      </p>

      <h2>How long we keep information</h2>
      <p>
        We keep account and shift records while your account is open and for as long as needed afterward for payments,
        taxes, disputes and legal requirements. When you ask us to delete your account, we delete or anonymize your
        information unless we must keep it for those reasons.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>You can view and update your profile at any time in the app.</li>
        <li>You can turn off location access in your phone's settings; check-in will still work without it.</li>
        <li>
          To get a copy of your information, correct it or delete your account, email us at {email}.
        </li>
      </ul>

      <h2>Age requirement</h2>
      <p>UrGigs is for people 18 and older. We do not knowingly collect information from anyone under 18.</p>

      <h2>Changes to this policy</h2>
      <p>
        If we change this policy, we will update the date at the top and, for significant changes, let you know in the
        app or by email.
      </p>

      <h2>Contact</h2>
      <p>Questions about privacy? Email {email}.</p>
    </LegalPage>
  );
}
