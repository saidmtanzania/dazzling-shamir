import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: "Helvetica" },
  header: { marginBottom: 30 },
  title: { fontSize: 24, fontWeight: "bold", color: "#1a1a1a" },
  subtitle: { fontSize: 10, color: "#666", marginTop: 4 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: "bold", marginBottom: 8, color: "#333", borderBottom: "1 solid #eee", paddingBottom: 4 },
  label: { color: "#666", width: 120 },
  value: { fontWeight: "bold" },
  tableHeader: { flexDirection: "row", backgroundColor: "#f5f5f5", padding: 8, fontWeight: "bold" },
  tableRow: { flexDirection: "row", padding: 8, borderBottom: "1 solid #eee" },
  col1: { width: "40%" },
  col2: { width: "20%" },
  col3: { width: "20%" },
  col4: { width: "20%", textAlign: "right" },
  totalRow: { flexDirection: "row", padding: 8, borderTop: "2 solid #333", marginTop: 4 },
  totalLabel: { width: "80%", textAlign: "right", fontWeight: "bold", fontSize: 14 },
  totalValue: { width: "20%", textAlign: "right", fontWeight: "bold", fontSize: 14 },
  status: { padding: "4 8", borderRadius: 4, fontSize: 10, fontWeight: "bold" },
  statusPaid: { backgroundColor: "#dcfce7", color: "#166534" },
  statusPending: { backgroundColor: "#fef3c7", color: "#92400e" },
  statusOverdue: { backgroundColor: "#fee2e2", color: "#991b1b" },
  footer: { position: "absolute", bottom: 30, left: 40, right: 40, textAlign: "center", color: "#999", fontSize: 8, borderTop: "1 solid #eee", paddingTop: 8 },
});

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

function formatTZS(amount: number) {
  return `TZS ${new Intl.NumberFormat("en-US").format(amount)}`;
}

function getStatusStyle(status: string) {
  switch (status) {
    case "paid": return styles.statusPaid;
    case "overdue": return styles.statusOverdue;
    default: return styles.statusPending;
  }
}

export function InvoiceDocument({ data }: { data: InvoiceData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.row}>
            <View>
              <Text style={styles.title}>INVOICE</Text>
              <Text style={styles.subtitle}>{data.invoice_number}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={[styles.status, getStatusStyle(data.status)]}>
                {data.status.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        {/* Dates & Customer */}
        <View style={{ flexDirection: "row", marginBottom: 20 }}>
          <View style={{ width: "50%" }}>
            <Text style={styles.sectionTitle}>Bill To</Text>
            <Text style={{ fontWeight: "bold", marginBottom: 2 }}>
              {data.customer.full_name}
            </Text>
            <Text>{data.customer.email}</Text>
            <Text>{data.customer.phone_number}</Text>
            {data.customer.physical_address && (
              <Text>{data.customer.physical_address}</Text>
            )}
          </View>
          <View style={{ width: "50%", alignItems: "flex-end" }}>
            <Text style={styles.sectionTitle}>Invoice Details</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Billing Date:</Text>
              <Text>{data.billing_date}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Due Date:</Text>
              <Text style={{ fontWeight: "bold" }}>{data.due_date}</Text>
            </View>
          </View>
        </View>

        {/* Line Items Table */}
        <View style={styles.section}>
          <View style={styles.tableHeader}>
            <Text style={styles.col1}>Description</Text>
            <Text style={styles.col2}>SIM Number</Text>
            <Text style={styles.col3}>ISP</Text>
            <Text style={styles.col4}>Amount</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.col1}>{data.package_name}</Text>
            <Text style={styles.col2}>{data.sim_number}</Text>
            <Text style={styles.col3}>{data.isp_name}</Text>
            <Text style={styles.col4}>{formatTZS(data.amount)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Due:</Text>
            <Text style={styles.totalValue}>{formatTZS(data.amount)}</Text>
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          This invoice was generated by the SIM Subscription Tracking System (SSTS).
          Please make payment by the due date to avoid service interruption.
        </Text>
      </Page>
    </Document>
  );
}
