import Link from "next/link";
import InfoPage from "@/components/InfoPage";

const ContactPage = () => {
  return (
    <InfoPage eyebrow="Contact" title="Need help with Dental Pro?">
      <p>
        For booking, account, or voice-session questions, start on the{" "}
        <Link href="/help" className="text-primary hover:underline">
          Help
        </Link>{" "}
        page. Most setup questions are covered there.
      </p>
      <p>
        If you already have an account, you can book a visit from Appointments
        or manage your plan from the Pro page. This demo does not include a live
        support inbox.
      </p>
    </InfoPage>
  );
};

export default ContactPage;
