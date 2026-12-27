import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import AppointmentConfirmationEmail from "@/components/emails/AppointmentConfirmationEmail";
import { isDemoEmail, isValidEmail } from "@/lib/demo";
import resend from "@/lib/resend";

export async function POST(request: Request) {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const signedInEmail = user.emailAddresses[0]?.emailAddress;

    if (!signedInEmail) {
      return NextResponse.json(
        { error: "No email address on this account" },
        { status: 400 },
      );
    }

    const body = await request.json();

    const {
      doctorName,
      appointmentDate,
      appointmentTime,
      appointmentType,
      duration,
      price,
      recipientEmail,
    } = body;

    if (!doctorName || !appointmentDate || !appointmentTime) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const isDemoUser = isDemoEmail(signedInEmail);
    const requestedEmail =
      typeof recipientEmail === "string" ? recipientEmail.trim() : "";

    if (isDemoUser && !requestedEmail) {
      return NextResponse.json(
        { message: "Confirmation email skipped", skipped: true },
        { status: 200 },
      );
    }

    if (isDemoUser && !isValidEmail(requestedEmail)) {
      return NextResponse.json(
        { error: "Enter a valid email address" },
        { status: 400 },
      );
    }

    const destinationEmail = isDemoUser ? requestedEmail : signedInEmail;

    const fromAddress =
      process.env.RESEND_FROM_EMAIL || "Dental Pro <no-reply@resend.dev>";

    const { data, error } = await resend.emails.send({
      from: fromAddress,
      to: [destinationEmail],
      subject: "Appointment Confirmation - Dental Pro",
      react: AppointmentConfirmationEmail({
        doctorName,
        appointmentDate,
        appointmentTime,
        appointmentType,
        duration,
        price,
      }),
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json(
        { error: "Failed to send email" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { message: "Email sent successfully", emailId: data?.id },
      { status: 200 },
    );
  } catch (error) {
    console.error("Email sending error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
