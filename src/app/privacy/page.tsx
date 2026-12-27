import InfoPage from "@/components/InfoPage";

const PrivacyPage = () => {
  return (
    <InfoPage eyebrow="Privacy" title="How your information is used">
      <p>
        Dental Pro uses your account details to sign you in, save appointments,
        and send booking confirmation emails. Voice conversations on paid plans
        are used to answer the questions you ask during a session.
      </p>
      <p>
        Authentication is handled by Clerk, appointment data is stored in
        PostgreSQL, and confirmation emails are sent with Resend. Share only the
        information you are comfortable using for booking or general guidance.
      </p>
    </InfoPage>
  );
};

export default PrivacyPage;
