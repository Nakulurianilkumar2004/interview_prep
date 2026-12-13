import { LegalPage } from "@/components/marketing/legal-page";
import { SITE } from "@/lib/site";

export const metadata = { title: "Refund & Cancellation Policy" };

export default function RefundPolicyPage() {
  return (
    <LegalPage title="Refund & Cancellation Policy">
      <section>
        <p>
          {SITE.name} sells prepaid, one-time digital passes. There is no subscription, so there is
          nothing to cancel and you are never charged automatically.
        </p>
      </section>
      <section>
        <h2>When we refund</h2>
        <ul>
          <li>
            <strong>Failed or duplicate payments:</strong> if money was debited but the pass was not
            activated, or you were charged twice for one order, we refund the amount in full.
          </li>
          <li>
            <strong>Unused pass, requested within 7 days:</strong> if you have not used any AI scan
            or mock interview from the pass, you can request a full refund within 7 days of purchase.
          </li>
        </ul>
      </section>
      <section>
        <h2>When we cannot refund</h2>
        <ul>
          <li>Once any AI scan or mock interview from the pass has been used, or after 7 days.</li>
          <li>For passes that have expired, or for dissatisfaction with an AI report&apos;s content.</li>
          <li>Where an account was suspended for breaching our Terms.</li>
        </ul>
      </section>
      <section>
        <h2>How to request a refund</h2>
        <p>
          Email{" "}
          <a className="underline" href={`mailto:${SITE.supportEmail}`}>
            {SITE.supportEmail}
          </a>{" "}
          from your registered address with your Razorpay payment ID. We respond within 2 business
          days.
        </p>
      </section>
      <section>
        <h2>Timeline</h2>
        <p>
          Approved refunds are issued to the original payment method through Razorpay and typically
          reach your account in 5–7 business days, depending on your bank.
        </p>
      </section>
    </LegalPage>
  );
}
