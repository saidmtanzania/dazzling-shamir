"use client";

import { Button } from "@/components/ui/button";
import { Download, Mail, Loader2 } from "lucide-react";
import { resendInvoiceEmail, downloadInvoicePdf } from "../actions";
import { toast } from "sonner";
import { useState } from "react";

export function InvoiceActions({ invoiceId }: { invoiceId: string }) {
  const [sendingEmail, setSendingEmail] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleResend = async () => {
    setSendingEmail(true);
    try {
      const result = await resendInvoiceEmail(invoiceId);
      if (result.success) {
        toast.success("Invoice email sent successfully");
      } else {
        toast.error(result.error || "Failed to send email");
      }
    } catch {
      toast.error("Failed to send email");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const result = await downloadInvoicePdf(invoiceId);
      if (result.success && result.pdf) {
        const blob = new Blob(
          [Uint8Array.from(atob(result.pdf), (c) => c.charCodeAt(0))],
          { type: "application/pdf" }
        );
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = result.filename || "invoice.pdf";
        a.click();
        URL.revokeObjectURL(url);
      } else {
        toast.error("Failed to generate PDF");
      }
    } catch {
      toast.error("Failed to download PDF");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <Button variant="outline" onClick={handleDownload} disabled={downloading}>
        {downloading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Download className="mr-2 h-4 w-4" />
        )}
        Download PDF
      </Button>
      <Button variant="outline" onClick={handleResend} disabled={sendingEmail}>
        {sendingEmail ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Mail className="mr-2 h-4 w-4" />
        )}
        Resend Email
      </Button>
    </>
  );
}
