import Link from "next/link";
import InfoPage from "@/components/InfoPage";

const HelpPage = () => {
  return (
    <InfoPage eyebrow="Help" title="Common questions">
      <div>
        <h2 className="text-foreground font-semibold mb-1">
          How do I book an appointment?
        </h2>
        <p>
          Create an account, open Appointments, choose a dentist, pick a time,
          and confirm. A confirmation email is sent after booking.
        </p>
      </div>
      <div>
        <h2 className="text-foreground font-semibold mb-1">
          How do I use the voice assistant?
        </h2>
        <p>
          Voice conversations are available on AI Basic and AI Pro. After you
          upgrade from the Pro page, open Voice and start a call.
        </p>
      </div>
      <div>
        <h2 className="text-foreground font-semibold mb-1">
          When should I see a dentist?
        </h2>
        <p>
          Use the assistant for general guidance, then book a visit if you have
          pain, swelling, or another concern that needs professional care. More
          help is on the{" "}
          <Link href="/contact" className="text-primary hover:underline">
            contact page
          </Link>
          .
        </p>
      </div>
    </InfoPage>
  );
};

export default HelpPage;
