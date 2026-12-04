import type { ToolMeta } from '../../pdf/toolsMeta'

// Listing only. Logic lives in specs/business.ts.
const t = (slug: string, name: string, short: string, description: string, icon: string, tags: string[]): ToolMeta => ({
  slug,
  name,
  short,
  description,
  icon,
  category: 'business',
  status: 'real',
  accept: '',
  custom: 'kit',
  tags,
})

const TOOLS: ToolMeta[] = [
  t('invoice-generator', 'Invoice Generator', 'Make a PDF invoice', 'Fill in your details and line items and get a clean, printable PDF invoice with tax, discount and totals worked out for you.', 'Inv', ['invoice template', 'bill', 'freelance invoice', 'invoice maker', 'create invoice pdf', 'billing']),
  t('receipt-generator', 'Receipt Generator', 'PDF receipt with a PAID stamp', 'Make a PDF receipt for a payment you have received, with the items, tax, payment method and an optional PAID stamp.', 'Rct', ['receipt template', 'payment receipt', 'cash receipt', 'sales receipt', 'receipt maker']),
  t('quote-generator', 'Quote Generator', 'PDF quote or estimate', 'Turn a price list into a professional PDF quote or estimate with a valid-until date, terms and totals.', 'Qt', ['estimate', 'quotation', 'price quote', 'estimate template', 'proposal pricing']),
  t('purchase-order-generator', 'Purchase Order Generator', 'PDF purchase order', 'Make a PDF purchase order with a PO number, vendor and ship-to addresses, items, tax and shipping.', 'PO', ['purchase order template', 'po form', 'supplier order', 'procurement']),
  t('packing-slip-generator', 'Packing Slip Generator', 'Items and quantities, no prices', 'Print a packing slip for a parcel: ship-to address, order number, items with quantities and a tick box for each, no prices.', 'Pk', ['packing list', 'delivery note', 'shipping slip', 'dispatch note', 'order slip']),
  t('credit-note-generator', 'Credit Note Generator', 'PDF credit against an invoice', 'Make a PDF credit note that refers to an earlier invoice, with the credited items and amounts shown as negative values.', 'CN', ['credit memo', 'refund note', 'credit invoice', 'invoice correction']),
  t('timesheet-invoice', 'Timesheet Invoice', 'Bill hours at an hourly rate', 'Paste your time entries as date, hours and description, set an hourly rate and get a PDF invoice with total hours and amount.', 'Hrs', ['hourly invoice', 'time sheet', 'billable hours', 'freelancer hours', 'consulting invoice']),
  t('certificate-generator', 'Certificate Generator', 'Printable landscape certificate', 'Design a landscape certificate of achievement, completion or appreciation with a name, reason, date, signer and a choice of borders.', 'Crt', ['certificate template', 'award certificate', 'certificate of completion', 'certificate of appreciation', 'diploma']),
]

export default TOOLS
