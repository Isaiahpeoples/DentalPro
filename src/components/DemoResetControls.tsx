"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

function DemoResetControls() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [resetting, setResetting] = useState<"appointments" | "plan" | null>(
    null,
  );

  const runReset = async (kind: "appointments" | "plan") => {
    try {
      setResetting(kind);
      const response = await fetch("/api/demo-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointments: kind === "appointments",
          plan: kind === "plan",
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Reset failed");
      }

      if (kind === "appointments") {
        await queryClient.invalidateQueries({
          queryKey: ["getUserAppointments"],
        });
        toast.success("Demo appointments were cleared.");
      } else {
        toast.success("Demo plan was reset to Free.");
      }

      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to reset the demo.",
      );
    } finally {
      setResetting(null);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={resetting !== null}
            aria-label="Reset visits"
          >
            {resetting === "appointments" ? (
              "Resetting..."
            ) : (
              <>
                <span className="md:hidden">Visits</span>
                <span className="hidden md:inline">Reset visits</span>
              </>
            )}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset demo appointments?</AlertDialogTitle>
            <AlertDialogDescription>
              This clears every appointment booked on the shared demo account so
              the next visitor can start fresh.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => runReset("appointments")}>
              Reset appointments
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={resetting !== null}
            aria-label="Reset plan"
          >
            {resetting === "plan" ? (
              "Resetting..."
            ) : (
              <>
                <span className="md:hidden">Plan</span>
                <span className="hidden md:inline">Reset plan</span>
              </>
            )}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset demo subscription?</AlertDialogTitle>
            <AlertDialogDescription>
              This returns the shared demo account to the Free plan so the next
              visitor can try upgrades again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => runReset("plan")}>
              Reset plan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default DemoResetControls;
