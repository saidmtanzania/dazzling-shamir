import { renderToBuffer } from "@react-pdf/renderer";
import { InvoiceDocument } from "./invoice-template";
import React from "react";

type InvoiceData = {
  invoice_number: string;
  billing_date: string;
  due_date: string;
  status: string;
  amount: number;
  customer: {
    full_name: string;
    email: string;
    phone_number: string;
    physical_address?: string | null;
  };
  sim_number: string;
  isp_name: string;
  package_name: string;
};

export async function generateInvoicePdf(
  data: InvoiceData
): Promise<Buffer> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const buffer = await renderToBuffer(
    React.createElement(InvoiceDocument, { data }) as any
  );
  return Buffer.from(buffer);
}
