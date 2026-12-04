import type { ToolContent } from '../types'

const FONT_FAQ = {
  q: 'Can I use any language or currency symbol?',
  a: 'The PDF uses the standard Helvetica and Times fonts, which cover English and Western European languages plus symbols such as $, €, £ and ¥. A few others, such as ₹, are written as letters (Rs.), and anything the font cannot draw is replaced with a question mark and listed in the note under the download.',
}
const PRIVATE_WHY = { h: 'Your figures stay on your computer', x: 'The PDF is drawn in this browser tab. Client names, prices and addresses are never uploaded or stored.' }

export const CONTENT: ToolContent[] = [
  {
    slug: 'invoice-generator',
    answer:
      'Invoice Generator turns your business details, client details and line items into a clean PDF invoice. It works out each line, the subtotal, discount, tax and total due, adds page numbers, and runs entirely in your browser.',
    whatHeading: 'What goes on an invoice?',
    what: [
      {
        term: 'The parts of an invoice',
        definition:
          'Who is billing, who is being billed, a unique invoice number, the issue date and the due date, then a table of what was supplied with quantities and prices. Below that come the subtotal, any discount, tax and the total due, followed by payment terms such as bank details.',
      },
      {
        term: 'How the totals are worked out',
        definition:
          'Each line is quantity times unit price, rounded to the cent. The discount comes off the subtotal, tax is charged on what remains, and every step is rounded to the cent so the figures on the page always add up.',
      },
    ],
    why: [
      { h: 'Looks professional in a minute', x: 'Your name in your accent colour, a clear bill-to block, right-aligned figures and a bold total. Long lists flow onto extra pages with the table header repeated.' },
      { h: 'No template to fight', x: 'Type or paste line items as plain text, one per line. Rows copied from a spreadsheet work too.' },
      PRIVATE_WHY,
    ],
    how: [
      { h: 'Fill in Invoice Generator with your details and your client\'s.', x: 'Your business name, address and contact line, then the client name and address.' },
      { h: 'Add the line items.', x: 'One per line as Description | quantity | unit price, for example Logo design | 1 | 450. If a line cannot be read, the message names its line number.' },
      { h: 'Set number, dates, tax and discount.', x: 'Choose your currency symbol, number style, accent colour and A4 or US Letter.' },
      { h: 'Press Make the invoice and download the PDF.', x: 'Check the note under the download for the page count and total, then send it to your client.' },
    ],
    faqs: [
      { q: 'Does it save my invoices or number them automatically?', a: 'No. Nothing is stored, so keep the PDF and choose the next number yourself. A simple pattern such as INV-0001, INV-0002 keeps them in order.' },
      { q: 'Can I add a line with a negative amount?', a: 'Yes. A negative unit price, such as Deposit received | 1 | -200, is subtracted from the subtotal. A quantity of zero is not accepted.' },
      { q: 'Is this a legally valid invoice?', a: 'It contains the details most tax authorities expect, but rules differ between countries. If you are registered for VAT or sales tax, add your registration number in the contact line and check your local requirements.' },
      FONT_FAQ,
    ],
    entities: ['Invoice', 'Sales tax', 'Value-added tax', 'Payment terms', 'PDF'],
    keywords: ['invoice generator', 'free invoice maker', 'invoice template pdf', 'create invoice online', 'freelance invoice', 'simple invoice'],
    metaTitle: 'Invoice Generator: Free PDF Invoice Maker',
    metaDescription: 'Make a professional PDF invoice with line items, tax, discount and totals worked out for you. Free, no sign-up, and it runs in your browser.',
  },
  {
    slug: 'receipt-generator',
    answer:
      'Receipt Generator makes a PDF receipt for a payment you have received: your business details, the items, tax, the date and method of payment, the total paid and an optional PAID stamp. Nothing is uploaded; the PDF is built in your browser.',
    whatHeading: 'What is the difference between a receipt and an invoice?',
    what: [
      {
        term: 'Receipt',
        definition: 'A receipt confirms that money has already been paid. It shows what was bought, how much was paid, when and how, so it says Total paid rather than Total due.',
      },
      {
        term: 'Invoice',
        definition: 'An invoice asks for payment that is still owed, with a due date. Use the [Invoice Generator](/tools/invoice-generator) for that.',
      },
    ],
    why: [
      { h: 'Proof of payment on request', x: 'Customers paying in cash or by transfer often need a receipt for expenses. Make one in under a minute.' },
      { h: 'Clear at a glance', x: 'An optional PAID stamp with the payment date sits next to the total, so nobody mistakes it for a bill.' },
      PRIVATE_WHY,
    ],
    how: [
      { h: 'Enter your details in Receipt Generator.', x: 'Your business name and address, plus the customer if you know them. Both customer fields are optional.' },
      { h: 'List what was paid for.', x: 'One item per line as Description | quantity | unit price, and add a tax rate if prices exclude tax.' },
      { h: 'Set the date paid and payment method.', x: 'For example Cash, Card or Bank transfer. Leave the PAID stamp on or switch it off.' },
      { h: 'Press Make the receipt and download it.', x: 'Print it or send the PDF by email.' },
    ],
    faqs: [
      { q: 'Can I make a receipt without a customer name?', a: 'Yes. Leave the customer fields empty and that block is left out of the page.' },
      { q: 'What paper size is it?', a: 'A4 or US Letter, whichever you choose. Both print well on a normal office printer.' },
      { q: 'Can I show tax that is already included in the price?', a: 'The tax rate is added on top of the item prices. If your prices already include tax, set the rate to 0 and mention the included tax in the message box.' },
      FONT_FAQ,
    ],
    entities: ['Receipt', 'Proof of payment', 'Sales tax', 'PDF'],
    keywords: ['receipt generator', 'receipt maker', 'payment receipt template', 'cash receipt pdf', 'free receipt template', 'sales receipt'],
    metaTitle: 'Receipt Generator: Make a PDF Payment Receipt',
    metaDescription: 'Make a PDF receipt with items, tax, payment method and an optional PAID stamp. Free, no sign-up, and built in your browser so nothing is uploaded.',
  },
  {
    slug: 'quote-generator',
    answer:
      'Quote Generator turns a list of items and prices into a PDF quote or estimate with a quote number, a valid-until date, discount, tax, a clear total and your terms. It runs in your browser, so prices you are still negotiating are never uploaded.',
    whatHeading: 'Quote or estimate: which one?',
    what: [
      { term: 'Quote', definition: 'A quote is a fixed price for a defined job. Once the client accepts it, both sides usually treat the price as agreed, which is why a valid-until date matters.' },
      { term: 'Estimate', definition: 'An estimate is your best guess at the cost when the final amount may change, for example with repairs. The document is the same; only the title and total label change.' },
    ],
    why: [
      { h: 'Win work faster', x: 'Send a tidy, numbered PDF while the client is still interested, instead of a price in the body of an email.' },
      { h: 'Protect yourself with a deadline', x: 'The valid-until date is printed in the header and repeated under the total, so old prices are not held against you.' },
      PRIVATE_WHY,
    ],
    how: [
      { h: 'Choose Quote or Estimate in Quote Generator.', x: 'Then add your details and the client\'s.' },
      { h: 'Add the items.', x: 'One per line as Description | quantity | unit price. Set a discount or tax rate if needed.' },
      { h: 'Set the date, valid-until date and terms.', x: 'Terms might cover deposits, revisions or what is not included.' },
      { h: 'Press Make the quote and send the PDF.', x: 'When the client accepts, copy the same lines into the [Invoice Generator](/tools/invoice-generator).' },
    ],
    faqs: [
      { q: 'How long should a quote be valid?', a: 'Thirty days is common. Use a shorter period if your own costs change quickly, such as materials or exchange rates.' },
      { q: 'Can the client sign it?', a: 'The PDF has no signature box. A client can reply by email to accept, or sign it with [Sign PDF](/tools/sign-pdf).' },
      { q: 'Can I turn the quote into an invoice?', a: 'Yes. The line items use the same format in both tools, so paste them into the invoice generator unchanged.' },
      FONT_FAQ,
    ],
    entities: ['Quotation', 'Estimate', 'Proposal', 'PDF'],
    keywords: ['quote generator', 'estimate template', 'free quote maker', 'quotation pdf', 'price quote template', 'job estimate'],
    metaTitle: 'Quote Generator: Free PDF Quote and Estimate Maker',
    metaDescription: 'Make a PDF quote or estimate with line items, discount, tax, a valid-until date and your terms. Free, private and it runs entirely in your browser.',
  },
  {
    slug: 'purchase-order-generator',
    answer:
      'Purchase Order Generator makes a PDF purchase order with your PO number, order and delivery dates, vendor and ship-to addresses, the items you are ordering, tax, shipping and an order total. It is built in your browser and nothing is uploaded.',
    whatHeading: 'What is a purchase order?',
    what: [
      {
        term: 'Purchase order (PO)',
        definition:
          'A purchase order is the buyer\'s written order to a supplier: what to send, how many, at what price, where and by when. The supplier quotes the PO number on their invoice, which makes it easy to match the two when paying.',
      },
    ],
    why: [
      { h: 'Fewer mistakes on delivery', x: 'Quantities, prices and the delivery address are written down before anything ships.' },
      { h: 'Easier bookkeeping', x: 'Matching invoices to PO numbers shows straight away whether you were charged for what you ordered.' },
      PRIVATE_WHY,
    ],
    how: [
      { h: 'Enter your business in Purchase Order Generator.', x: 'Then the vendor name and address.' },
      { h: 'Set where it should go.', x: 'Fill in Ship to for a different address, or leave it empty to use your own.' },
      { h: 'List the items and costs.', x: 'One per line as Description | quantity | unit price, then any tax rate and shipping cost.' },
      { h: 'Press Make the purchase order and send it.', x: 'Download the PDF and email it to the supplier.' },
    ],
    faqs: [
      { q: 'Is a purchase order a contract?', a: 'In many places a PO becomes binding once the supplier accepts it. The exact rules depend on your country and your agreement with the supplier.' },
      { q: 'How should I number purchase orders?', a: 'Any unique pattern works. Many businesses use the year and a sequence, such as PO-2026-001.' },
      { q: 'Can I add product codes?', a: 'Put the code at the start of the description, for example SKU-1042 A4 paper. The description column wraps long text.' },
      FONT_FAQ,
    ],
    entities: ['Purchase order', 'Procurement', 'Supplier', 'Invoice'],
    keywords: ['purchase order generator', 'purchase order template', 'po template pdf', 'create purchase order', 'free po form'],
    metaTitle: 'Purchase Order Generator: Free PDF PO Template',
    metaDescription: 'Make a PDF purchase order with PO number, vendor, ship-to address, items, tax and shipping. Free and private: it is built entirely in your browser.',
  },
  {
    slug: 'packing-slip-generator',
    answer:
      'Packing Slip Generator prints a packing slip for a parcel: your return address, the ship-to address, order number, ship date and method, and each item with its quantity and a tick box. It shows no prices, and it runs entirely in your browser.',
    whatHeading: 'What is a packing slip?',
    what: [
      {
        term: 'Packing slip',
        definition:
          'A packing slip, or delivery note, goes inside the parcel. It lists what was packed so the customer can check the contents. It leaves prices out, which matters when the parcel is a gift.',
      },
    ],
    why: [
      { h: 'Pack without mistakes', x: 'Each line has a Packed box to tick as you go, and the total number of units is shown at the bottom.' },
      { h: 'Gift friendly', x: 'No prices appear anywhere on the slip.' },
      PRIVATE_WHY,
    ],
    how: [
      { h: 'Enter your shop details in Packing Slip Generator.', x: 'Then the customer\'s name and shipping address.' },
      { h: 'List the items.', x: 'One per line as Description | quantity, or SKU | Description | quantity. A line with no quantity counts as one.' },
      { h: 'Add the order number, ship date and method.', x: 'Add a short thank-you message if you like.' },
      { h: 'Press Make the packing slip and print it.', x: 'Fold it into the parcel.' },
    ],
    faqs: [
      { q: 'Does it make shipping labels?', a: 'No. It makes the slip that goes inside the box. Print the postage label from your carrier.' },
      { q: 'Can I include SKUs?', a: 'Yes. Use three parts per line, SKU | Description | quantity, and a SKU column appears.' },
      { q: 'Can I make many slips at once?', a: 'One slip per run. Change the order details and press the button again for the next parcel.' },
      FONT_FAQ,
    ],
    entities: ['Packing slip', 'Delivery note', 'Stock keeping unit', 'E-commerce'],
    keywords: ['packing slip generator', 'packing slip template', 'delivery note template', 'packing list pdf', 'shipping slip'],
    metaTitle: 'Packing Slip Generator: Free Printable PDF',
    metaDescription: 'Print a PDF packing slip with ship-to address, order number, items, quantities and tick boxes, without prices. Free and made in your browser.',
  },
  {
    slug: 'credit-note-generator',
    answer:
      'Credit Note Generator makes a PDF credit note that names the original invoice, lists the credited items, and shows every amount as a negative value with a total credit. Use it for refunds, returns and billing mistakes. It runs in your browser.',
    whatHeading: 'What is a credit note?',
    what: [
      {
        term: 'Credit note',
        definition:
          'A credit note, or credit memo, reduces what a customer owes on an invoice you have already issued. Instead of editing or deleting the invoice, which most accounting rules forbid, you issue a credit note that refers to it.',
      },
    ],
    why: [
      { h: 'Keeps your records clean', x: 'The original invoice stays untouched and the credit note explains the change, which is what accountants and tax offices expect.' },
      { h: 'Clear for the customer', x: 'The invoice number is printed in the header and in a sentence stating how much the credit reduces it by.' },
      PRIVATE_WHY,
    ],
    how: [
      { h: 'Enter your details in Credit Note Generator.', x: 'Then the customer and the number of the invoice being corrected.' },
      { h: 'List what is being credited.', x: 'One per line as Description | quantity | unit price, with positive numbers. They are shown as credits automatically.' },
      { h: 'Add the tax rate and the reason.', x: 'Use the same tax rate as the original invoice.' },
      { h: 'Press Make the credit note and send it.', x: 'Keep a copy alongside the original invoice.' },
    ],
    faqs: [
      { q: 'Should I type the amounts as negative?', a: 'No. Type normal positive prices. The tool shows them as negative because the whole document is a credit.' },
      { q: 'Does a credit note mean I have to refund money?', a: 'Not always. The credit can be refunded, or set against the next invoice. Say which in the reason box.' },
      { q: 'Can I credit only part of an invoice?', a: 'Yes. List only the items, or part quantities, that are being credited.' },
      FONT_FAQ,
    ],
    entities: ['Credit note', 'Credit memo', 'Invoice', 'Refund'],
    keywords: ['credit note generator', 'credit note template', 'credit memo pdf', 'invoice credit note', 'refund credit note'],
    metaTitle: 'Credit Note Generator: Free PDF Credit Memo',
    metaDescription: 'Make a PDF credit note that references an invoice, with credited items shown as negative amounts and a total credit. Free and runs in your browser.',
  },
  {
    slug: 'timesheet-invoice',
    answer:
      'Timesheet Invoice turns a list of time entries into a PDF invoice. Paste each entry as date, hours and description, set your hourly rate, and it adds up the hours, prices every line, applies tax and shows the total due. It runs in your browser.',
    whatHeading: 'How is an hourly invoice worked out?',
    what: [
      {
        term: 'Hours times rate',
        definition:
          'Each entry is priced as its hours times your hourly rate, rounded to the cent. The lines are added for the subtotal, tax is added on top, and the total hours appear in the totals block.',
      },
      {
        term: 'Writing hours',
        definition: 'Hours can be written as decimals (7.5), as hours and minutes (7:30) or as 7h30. All three mean seven and a half hours.',
      },
    ],
    why: [
      { h: 'Paste straight from a time tracker', x: 'Export or copy your entries and turn them into lines with the | separator, or paste tab-separated rows from a spreadsheet.' },
      { h: 'Clients see the detail', x: 'Every date and task is listed with its hours, which heads off questions about the bill.' },
      PRIVATE_WHY,
    ],
    how: [
      { h: 'Add your details to Timesheet Invoice.', x: 'Then the client, invoice number and dates.' },
      { h: 'Set your hourly rate.', x: 'Choose the currency symbol and number style.' },
      { h: 'Paste your time entries.', x: 'One per line as date | hours | description, for example 2026-12-01 | 7.5 | Site visit.' },
      { h: 'Press Make the invoice and download it.', x: 'The note under the download shows the total hours and amount.' },
    ],
    faqs: [
      { q: 'Can different lines have different rates?', a: 'Not here: one rate applies to every line. For mixed rates, use the [Invoice Generator](/tools/invoice-generator) with hours as the quantity and each rate as the unit price.' },
      { q: 'What date format should I use?', a: 'Dates written as 2026-12-01 are printed as 1 Dec 2026. Anything else, such as Week 48, is printed exactly as typed.' },
      { q: 'Does it round hours?', a: 'No. Hours are used as entered, and only the money amounts are rounded to the cent.' },
      FONT_FAQ,
    ],
    entities: ['Timesheet', 'Hourly rate', 'Billable hours', 'Invoice'],
    keywords: ['timesheet invoice', 'hourly invoice template', 'invoice for hours worked', 'billable hours invoice', 'freelance hourly invoice'],
    metaTitle: 'Timesheet Invoice: Bill Hours as a PDF Invoice',
    metaDescription: 'Paste your time entries, set an hourly rate and get a PDF invoice with total hours, tax and amount due. Free, private and it runs in your browser.',
  },
  {
    slug: 'certificate-generator',
    answer:
      'Certificate Generator makes a landscape PDF certificate with a title, the recipient\'s name, what it is for, the date, and a signer\'s name and title. Choose a border, serif or sans lettering and an accent colour. It runs in your browser.',
    whatHeading: 'What makes a good certificate?',
    what: [
      {
        term: 'Layout',
        definition:
          'A certificate reads from top to bottom: who is awarding it, what kind of certificate it is, who receives it and why, then the date and signature. The recipient\'s name is the largest text, and long names shrink to fit.',
      },
    ],
    why: [
      { h: 'Ready to print', x: 'A4 or US Letter in landscape, with the signature line left blank for a real pen.' },
      { h: 'Any occasion', x: 'Change the title and wording for completion, achievement, appreciation, employee of the month or a classroom award.' },
      { h: 'Nothing to install', x: 'The PDF is drawn in this tab. Names are never uploaded.' },
    ],
    how: [
      { h: 'Type the title in Certificate Generator.', x: 'For example Certificate of Completion.' },
      { h: 'Add the recipient and the reason.', x: 'The reason can run to a few lines and is centred under the name.' },
      { h: 'Add the date, signer and organisation.', x: 'Pick a border style, lettering and accent colour.' },
      { h: 'Press Make the certificate and print it.', x: 'Run it again with a new name for each person.' },
    ],
    faqs: [
      { q: 'Can I add a logo or a seal?', a: 'Not in this tool. To add a logo, open the PDF in [Edit PDF](/tools/edit-pdf) and place an image on it.' },
      { q: 'Can I make certificates for a whole class at once?', a: 'One certificate per run. Change the name and press the button again; the other settings stay as they were.' },
      { q: 'Can I sign it digitally?', a: 'Yes. Download it and add a signature image with [Sign PDF](/tools/sign-pdf), or print it and sign by hand.' },
      FONT_FAQ,
    ],
    entities: ['Certificate', 'Award', 'Certificate of completion', 'PDF'],
    keywords: ['certificate generator', 'certificate maker', 'free certificate template', 'certificate of completion', 'award certificate pdf', 'certificate of appreciation'],
    metaTitle: 'Certificate Generator: Free Printable PDF Certificate',
    metaDescription: 'Make a printable landscape certificate with a name, reason, date, signer, border and colours of your choice. Free, no sign-up, made in your browser.',
  },
]
