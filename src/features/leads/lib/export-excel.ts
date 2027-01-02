import writeXlsxFile, { type Row } from "write-excel-file/browser";
import {
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_LABELS,
  formatLeadDate,
  type EnquiryLead,
} from "@/features/leads/lib/types";

function safeText(value: string | null | undefined): string {
  const text = (value ?? "").trim();
  if (!text) return "";
  // Prevent formula execution if user input starts with formula trigger characters.
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

const HEADER_STYLE = {
  fontWeight: "bold" as const,
  color: "#FFFFFF",
  backgroundColor: "#0F244D",
  alignVertical: "center" as const,
};

export async function exportLeadsToExcel(
  leads: readonly EnquiryLead[],
  rangeLabel: string,
): Promise<void> {
  const headerRow: Row = [
    { value: "S.No", ...HEADER_STYLE },
    { value: "Name", ...HEADER_STYLE },
    { value: "Primary Mobile", ...HEADER_STYLE },
    { value: "Additional Mobiles", ...HEADER_STYLE },
    { value: "Course / Wing", ...HEADER_STYLE },
    { value: "Source", ...HEADER_STYLE },
    { value: "Status", ...HEADER_STYLE },
    { value: "Total Enquiries", ...HEADER_STYLE },
    { value: "Repeat Count", ...HEADER_STYLE },
    { value: "First Enquired", ...HEADER_STYLE },
    { value: "Last Enquired", ...HEADER_STYLE },
  ];

  const dataRows: Row[] = leads.map((lead, index) => {
    const repeats = Math.max(0, lead.enquiryCount - 1);
    return [
      { type: Number, value: index + 1 },
      { type: String, value: safeText(lead.name) },
      { type: String, value: `+91 ${lead.mobile}` },
      {
        type: String,
        value:
          lead.additionalMobiles.length > 0
            ? lead.additionalMobiles.map((num) => `+91 ${num}`).join(", ")
            : "—",
      },
      { type: String, value: safeText(lead.course) || "Not specified" },
      {
        type: String,
        value: safeText(LEAD_SOURCE_LABELS[lead.source] ?? lead.source),
      },
      { type: String, value: LEAD_STATUS_LABELS[lead.status] },
      { type: Number, value: lead.enquiryCount },
      {
        type: String,
        value: repeats > 0 ? `+${repeats} time${repeats === 1 ? "" : "s"}` : "0",
      },
      { type: String, value: formatLeadDate(lead.createdAt) },
      { type: String, value: formatLeadDate(lead.lastEnquiredAt) },
    ];
  });

  const slug = rangeLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const stamp = new Date().toISOString().slice(0, 10);
  const fileName = `dream-college-leads-${slug || "all"}-${stamp}.xlsx`;

  await writeXlsxFile([headerRow, ...dataRows], {
    columns: [
      { width: 7 },
      { width: 26 },
      { width: 17 },
      { width: 28 },
      { width: 30 },
      { width: 16 },
      { width: 13 },
      { width: 16 },
      { width: 14 },
      { width: 19 },
      { width: 19 },
    ],
    sheet: "Enquiry Leads",
    stickyRowsCount: 1,
  }).toFile(fileName);
}
