"use client";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FREE_CANCELLATION_HOURS } from "@/config/addons";
import type { StoredBooking } from "@/features/trips/utils/bookings";
import { formatINR } from "@/shared/utils/format-currency";
import { getRefund } from "@/features/trips/utils/trips";
import { Button } from "@/components/common/Button";

type CancelDialogProps = {
  booking: StoredBooking | null; // null = closed
  now: number;
  onClose: () => void;
  onConfirm: (booking: StoredBooking) => void;
};

/** Uses the shared <Dialog>, so it traps focus, closes on Escape and returns focus to the Cancel button. */
export default function CancelDialog({ booking, now, onClose, onConfirm }: CancelDialogProps) {
  const refund = booking ? getRefund(booking, now) : null;

  let message = "";
  if (refund) {
    if (refund.paid === 0) message = "No payment has been taken for this booking, so there is nothing to refund.";
    else if (refund.insideWindow) message = `You are inside the free-cancellation window. You will get a full refund of ${formatINR(refund.amount)}.`;
    else message = `Free cancellation ended ${FREE_CANCELLATION_HOURS} hours before pickup, so no refund applies to this cancellation.`;
  }

  return (
    <Dialog open={booking !== null} onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent>
        {booking && (
          <>
            <DialogHeader>
              <DialogTitle>Cancel {booking.reference}?</DialogTitle>
              <DialogDescription>
                {booking.routeTitle} · {booking.tripLabel}
              </DialogDescription>
            </DialogHeader>

            <p className="rounded-xl bg-muted p-3 text-sm text-body">{message}</p>

            <DialogFooter>
              <Button onClick={onClose} variant="outline">
                Keep booking
              </Button>
              <Button onClick={() => onConfirm(booking)} variant="danger">
                Yes, cancel
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
