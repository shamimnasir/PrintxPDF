import type { ToolContent } from '../types'

export const CONTENT: ToolContent[] = [
  {
    slug: 'percentage-calculator',
    answer:
      'Percentage Calculator answers the five everyday percent questions: X% of Y, what percent X is of Y, the percent change from one number to another, and increasing or decreasing a number by a percentage. The answer updates as you type, in your browser.',
    whatHeading: 'What can a percentage calculator work out?',
    what: [
      { term: 'Percent of a number', definition: 'X% of Y is X divided by 100, times Y. 15% of 80 is 12.' },
      { term: 'Percent change', definition: 'The difference between the new and old value, divided by the old value. Going from 50 to 60 is a 20% increase; going back from 60 to 50 is a 16.67% decrease, because the starting point changed.' },
    ],
    why: [
      { h: 'No formula to remember', x: 'Pick the question in plain words and fill in two numbers.' },
      { h: 'Full sentence answers', x: 'The result reads as a sentence, such as "From 50 to 60 is an increase of 20%", so you can paste it straight into a report.' },
      { h: 'Instant', x: 'Every change recalculates at once, which makes trying several numbers quick.' },
    ],
    how: [
      { h: 'Choose a question in Percentage Calculator.', x: 'X% of Y, X is what % of Y, % change from X to Y, or increase or decrease Y by X%.' },
      { h: 'Type X and Y.', x: 'Decimals and negative numbers are fine.' },
      { h: 'Read the answer.', x: 'The big number is the result; the row below says it in words, and Copy puts it on your clipboard.' },
    ],
    faqs: [
      { q: 'Why can a percent change not start from zero?', a: 'A change is measured relative to the starting value. Dividing by zero has no answer, so the calculator asks for a different starting value.' },
      { q: 'Is a 10% increase then a 10% decrease back to the start?', a: 'No. 100 up 10% is 110, and 110 down 10% is 99. Each percentage applies to a different base.' },
      { q: 'How many decimals does it show?', a: 'Up to six, with trailing zeros removed, so whole answers stay clean.' },
    ],
    entities: ['Percentage', 'Percent change', 'Ratio', 'Proportion'],
    keywords: ['percentage calculator', 'percent of a number', 'percent change calculator', 'what percent is x of y', 'percentage increase'],
    metaTitle: 'Percentage Calculator: % of, % Change, Increase',
    metaDescription: 'Work out X% of Y, what percent one number is of another, percent change, or increase and decrease by a percentage. Free and runs in your browser.',
  },
  {
    slug: 'discount-calculator',
    answer:
      'Discount Calculator shows the sale price and how much you save from an original price and a percent off. It can stack an extra discount on the reduced price and add sales tax at the end, with any currency symbol.',
    whatHeading: 'How are stacked discounts worked out?',
    what: [
      { term: 'Extra discount', definition: 'An "extra 10% off sale prices" is taken from the already reduced price, not the original. 25% off then 10% off is 32.5% in total, not 35%. The calculator shows the real combined figure.' },
      { term: 'Sales tax', definition: 'Tax is added after all discounts, which is how most shops charge it.' },
    ],
    why: [
      { h: 'See the true saving', x: 'Stacked offers look bigger than they are. The total discount row shows what you actually get.' },
      { h: 'Budget with tax included', x: 'Add your local sales tax to see the amount you will pay at the till.' },
      { h: 'Any currency', x: 'Change the symbol to €, £, ₹ or anything else; amounts are shown to two decimals.' },
    ],
    how: [
      { h: 'Enter the price in Discount Calculator.', x: 'Type the original price before any reduction.' },
      { h: 'Add the discount.', x: 'Type the percent off, and optionally an extra percent and a sales tax rate.' },
      { h: 'Read what you pay.', x: 'The result shows the final price, your saving and each step in between.' },
    ],
    faqs: [
      { q: 'Is 20% off plus 20% off the same as 40% off?', a: 'No. It is 36% off: the second 20% comes off a price that is already 20% lower.' },
      { q: 'Is the tax worked out before or after the discount?', a: 'After. Tax is charged on the discounted price.' },
      { q: 'Can the discount be more than 100%?', a: 'No. Each discount must be between 0 and 100%.' },
    ],
    entities: ['Discount', 'Sale price', 'Sales tax', 'Percent off'],
    keywords: ['discount calculator', 'sale price calculator', 'percent off calculator', 'price after discount', 'double discount calculator'],
    metaTitle: 'Discount Calculator: Sale Price, Savings and Tax',
    metaDescription: 'Find the sale price and your saving from a percent off, with an optional extra discount and sales tax. Any currency, free and runs in your browser.',
  },
  {
    slug: 'tip-calculator',
    answer:
      'Tip Calculator works out the tip, the total bill and what each person owes when you split it. You can round the total or each share up to a whole amount, and it shows the real tip percent after rounding.',
    whatHeading: 'How is a tip split?',
    what: [
      { term: 'Tip and share', definition: 'The tip is the bill times the tip percent. The total is divided equally between the people at the table.' },
      { term: 'Rounding up', definition: 'Rounding the total or each share up to a whole number adds a little to the tip. The calculator then shows the tip percent you are really leaving.' },
    ],
    why: [
      { h: 'Split fairly', x: 'Everyone sees the same share, tip included.' },
      { h: 'Easy cash amounts', x: 'Round each share up so nobody needs coins.' },
      { h: 'Works in any currency', x: 'Change the symbol to match the country you are in.' },
    ],
    how: [
      { h: 'Enter the bill in Tip Calculator.', x: 'Type the bill amount and the tip percent you want to leave.' },
      { h: 'Set the number of people.', x: 'Leave it at 1 if you are paying alone.' },
      { h: 'Pick rounding if you like.', x: 'Choose no rounding, round the total up, or round each share up.' },
    ],
    faqs: [
      { q: 'Should the tip be on the amount before or after tax?', a: 'Customs differ. Many people tip on the pre-tax amount; enter whichever figure you want the tip based on.' },
      { q: 'What does rounding each share up do?', a: 'Each person pays the next whole amount, and the extra goes to the tip.' },
      { q: 'Can I split unevenly?', a: 'No. The split is equal; for uneven splits, run it once per person with their part of the bill.' },
    ],
    entities: ['Gratuity', 'Restaurant bill', 'Bill splitting', 'Service charge'],
    keywords: ['tip calculator', 'split the bill calculator', 'gratuity calculator', 'how much to tip', 'bill splitter'],
    metaTitle: 'Tip Calculator: Tip, Total and Split the Bill',
    metaDescription: 'Work out the tip, the total and each person\'s share when splitting a bill, with optional rounding up. Any currency, free and runs in your browser.',
  },
  {
    slug: 'loan-calculator',
    answer:
      'Loan Calculator gives the monthly payment, total interest and total paid for a fixed-rate loan, using the standard amortization formula. A 200,000 loan at 6% over 30 years costs 1,199.10 a month. It also shows the first 12 months, every month or a yearly summary.',
    whatHeading: 'How is a loan payment calculated?',
    what: [
      { term: 'Amortization', definition: 'Each monthly payment is the same. Early payments are mostly interest; later ones are mostly principal. The schedule shows how each payment splits and the balance left after it.' },
      { term: 'The formula', definition: 'Payment = P × r ÷ (1 - (1 + r)^-n), where P is the amount borrowed, r the annual rate divided by 12, and n the number of months. At 0% the payment is simply P ÷ n.' },
    ],
    why: [
      { h: 'Compare offers', x: 'Change the rate or the term and see how much the total interest moves.' },
      { h: 'See the schedule', x: 'Download the month-by-month or year-by-year table as a CSV for a spreadsheet.' },
      { h: 'Private', x: 'Your figures stay in this browser tab.' },
    ],
    how: [
      { h: 'Enter the amount in Loan Calculator.', x: 'Type how much you are borrowing and the annual interest rate.' },
      { h: 'Set the term.', x: 'Enter it in years or months, from 1 month up to 100 years.' },
      { h: 'Choose what to show.', x: 'Summary gives the payment and totals; the other views give the amortization schedule.' },
    ],
    faqs: [
      { q: 'Does it include fees or insurance?', a: 'No. It assumes a fixed rate, monthly payments and monthly compounding with no fees. For a home loan with tax and insurance, use the [Mortgage Calculator](/tools/mortgage-calculator).' },
      { q: 'Why is the last payment slightly different?', a: 'The final payment clears whatever is left after rounding, so it can differ from the others by a few cents.' },
      { q: 'Is this the same as an EMI?', a: 'Yes. An equated monthly instalment uses the same formula.' },
    ],
    entities: ['Amortization', 'Annual percentage rate', 'Principal', 'Equated monthly instalment'],
    keywords: ['loan calculator', 'monthly payment calculator', 'amortization schedule', 'emi calculator', 'car loan calculator', 'personal loan calculator'],
    metaTitle: 'Loan Calculator: Monthly Payment and Amortization',
    metaDescription: 'Monthly payment, total interest and a full amortization schedule for any fixed-rate loan. Download the table as CSV. Free and runs in your browser.',
  },
  {
    slug: 'mortgage-calculator',
    answer:
      'Mortgage Calculator works out the monthly cost of a home: principal and interest from the price, down payment, rate and term, plus property tax, home insurance and any HOA charge. It also shows total interest. Mortgage insurance and closing costs are not included.',
    whatHeading: 'What goes into a monthly mortgage payment?',
    what: [
      { term: 'Principal and interest', definition: 'The loan is the price minus the down payment, repaid with the standard fixed-rate formula over the term.' },
      { term: 'Tax, insurance and HOA', definition: 'Yearly property tax and insurance are divided by 12 and added, along with any monthly HOA or service charge. Together these are often called PITI.' },
    ],
    why: [
      { h: 'Know the real monthly cost', x: 'The loan payment alone understates what owning a home costs each month.' },
      { h: 'Test your down payment', x: 'Enter it as a percent or an amount and see how it changes the payment.' },
      { h: 'See the long-term cost', x: 'Total interest over the term shows what the loan really costs.' },
    ],
    how: [
      { h: 'Enter the home price in Mortgage Calculator.', x: 'Then the down payment, as a percent of the price or as an amount.' },
      { h: 'Add the rate and term.', x: 'Type the interest rate and the loan length in years.' },
      { h: 'Add yearly costs.', x: 'Property tax and insurance per year, and HOA per month if you pay it.' },
    ],
    faqs: [
      { q: 'Is PMI included?', a: 'No. Private mortgage insurance varies by lender. With less than 20% down, the result reminds you that many lenders add it.' },
      { q: 'Does it handle adjustable rates?', a: 'No. It assumes the rate stays fixed for the whole term.' },
      { q: 'Are closing costs included?', a: 'No. Closing costs are paid up front, not monthly, so they are left out.' },
    ],
    entities: ['Mortgage', 'Down payment', 'Property tax', 'Homeowners insurance', 'HOA'],
    keywords: ['mortgage calculator', 'home loan calculator', 'mortgage payment calculator', 'piti calculator', 'house payment calculator'],
    metaTitle: 'Mortgage Calculator: Monthly Payment with Tax',
    metaDescription: 'Monthly mortgage payment from price, down payment, rate and term, with property tax, insurance and HOA added. Free and runs in your browser.',
  },
  {
    slug: 'compound-interest-calculator',
    answer:
      'Compound Interest Calculator shows how a starting amount and monthly contributions grow over time. Choose yearly, quarterly, monthly or daily compounding and see the final balance, what you put in and the interest earned, with a year-by-year table.',
    whatHeading: 'How does compound interest work?',
    what: [
      { term: 'Compounding', definition: 'Interest is added to the balance, and later interest is earned on that interest too. More frequent compounding grows a little faster at the same rate.' },
      { term: 'How this calculator counts', definition: 'The chosen compounding is turned into the equivalent monthly rate, and your contribution is added at the end of each month. That keeps the starting amount exact for any compounding choice.' },
    ],
    why: [
      { h: 'Plan savings', x: 'See what steady monthly saving adds up to after 10, 20 or 30 years.' },
      { h: 'Compare rates', x: 'Change one number and watch the gap between rates widen over time.' },
      { h: 'Export the table', x: 'Download the yearly breakdown as a CSV.' },
    ],
    how: [
      { h: 'Enter a starting amount in Compound Interest Calculator.', x: 'Add a monthly contribution if you plan to keep saving.' },
      { h: 'Set the rate, years and compounding.', x: 'Pick yearly, twice a year, quarterly, monthly or daily.' },
      { h: 'Read the result or the table.', x: 'Switch Show to Year by year for the breakdown.' },
    ],
    faqs: [
      { q: 'Are taxes and fees included?', a: 'No. The result is before tax, fees and inflation.' },
      { q: 'When are contributions added?', a: 'At the end of each month, so the first deposit starts earning in the second month.' },
      { q: 'Can I use a negative rate?', a: 'Yes, down to -100%, to see how a balance shrinks.' },
    ],
    entities: ['Compound interest', 'Future value', 'Annual percentage yield', 'Savings account'],
    keywords: ['compound interest calculator', 'investment calculator', 'savings growth calculator', 'future value calculator', 'monthly contribution calculator'],
    metaTitle: 'Compound Interest Calculator with Monthly Deposits',
    metaDescription: 'See how savings grow with compound interest and monthly contributions, with yearly, monthly or daily compounding and a yearly table. Free, in-browser.',
  },
  {
    slug: 'simple-interest-calculator',
    answer:
      'Simple Interest Calculator applies I = P × r × t: interest on the principal only, never on earlier interest. Enter the principal, the yearly rate and a time in years, months or days, and get the interest and the total.',
    whatHeading: 'What is simple interest?',
    what: [
      { term: 'Simple interest', definition: 'Interest charged only on the original amount. 5,000 at 4% for 3 years earns 600, the same 200 each year.' },
      { term: 'Time in days', definition: 'Days are divided by a 365-day year. Some lenders use 360 days, which gives a slightly higher figure.' },
    ],
    why: [
      { h: 'Check a short loan', x: 'Many short-term and personal loans between people use simple interest.' },
      { h: 'Learn the formula', x: 'The result matches the textbook formula, step for step.' },
      { h: 'Any currency', x: 'Set your own symbol; amounts show to two decimals.' },
    ],
    how: [
      { h: 'Enter the principal in Simple Interest Calculator.', x: 'Type the amount borrowed or saved.' },
      { h: 'Add the rate and time.', x: 'The rate is per year; the time can be years, months or days.' },
      { h: 'Read the interest and total.', x: 'The interest per year is shown too.' },
    ],
    faqs: [
      { q: 'How is it different from compound interest?', a: 'Compound interest also earns on past interest, so it grows faster. Try the [Compound Interest Calculator](/tools/compound-interest-calculator) to compare.' },
      { q: 'Which day count does it use?', a: 'A 365-day year.' },
      { q: 'Can I work backwards to the rate?', a: 'Not directly. Change the rate until the interest matches the figure you have.' },
    ],
    entities: ['Simple interest', 'Principal', 'Interest rate', 'Day count convention'],
    keywords: ['simple interest calculator', 'simple interest formula', 'interest on principal', 'flat interest calculator'],
    metaTitle: 'Simple Interest Calculator: I = P × r × t',
    metaDescription: 'Work out simple interest and the total from principal, yearly rate and time in years, months or days. Free, private and runs in your browser.',
  },
  {
    slug: 'savings-goal-calculator',
    answer:
      'Savings Goal Calculator tells you how much to save each month to reach a target by a set time. It counts what you already have and the interest it earns, assuming deposits at the end of each month and monthly compounding.',
    whatHeading: 'How is the monthly saving worked out?',
    what: [
      { term: 'Monthly saving', definition: 'Your current savings are grown at the rate first. The gap left to the goal is then spread over the months, with each deposit also earning interest until the end.' },
      { term: 'Already enough', definition: 'If what you have reaches the goal on interest alone, the calculator says so instead of giving a payment.' },
    ],
    why: [
      { h: 'Turn a goal into a habit', x: 'A clear monthly figure is easier to stick to than a big target.' },
      { h: 'See interest at work', x: 'The result splits what you put in from what interest adds.' },
      { h: 'Weekly figure too', x: 'A weekly amount is shown for people paid weekly.' },
    ],
    how: [
      { h: 'Enter your target in Savings Goal Calculator.', x: 'Add what you have already saved, if anything.' },
      { h: 'Set the time and rate.', x: 'Years to reach the goal, and the yearly interest rate you expect.' },
      { h: 'Read the monthly amount.', x: 'Set up a standing transfer for that figure.' },
    ],
    faqs: [
      { q: 'Does it allow for inflation?', a: 'No. Raise the goal to allow for rising prices.' },
      { q: 'What if I deposit at the start of the month?', a: 'You would need slightly less, because each deposit earns one more month of interest.' },
      { q: 'Can the rate be zero?', a: 'Yes. Then the gap is simply divided by the number of months.' },
    ],
    entities: ['Savings goal', 'Sinking fund', 'Compound interest', 'Emergency fund'],
    keywords: ['savings goal calculator', 'how much to save per month', 'monthly savings calculator', 'savings plan calculator'],
    metaTitle: 'Savings Goal Calculator: How Much to Save a Month',
    metaDescription: 'Find how much to save each month to reach a savings goal by a set time, counting interest and what you already have. Free and runs in your browser.',
  },
  {
    slug: 'age-calculator',
    answer:
      'Age Calculator gives an exact age in years, months and days from a date of birth, plus the total in months, weeks and days, the date of the next birthday and the weekday you were born. Measure to today or any other date.',
    whatHeading: 'How is an exact age counted?',
    what: [
      { term: 'Years, months and days', definition: 'Whole calendar years are counted first, then whole months, then the days left over, the same way people count ages by hand.' },
      { term: 'Leap-day birthdays', definition: 'Someone born on 29 February has their birthday counted on 28 February in years without one.' },
    ],
    why: [
      { h: 'Fill in forms', x: 'Get the exact age on a given date for applications and eligibility rules.' },
      { h: 'Count down', x: 'See how many days until the next birthday and the age you will turn.' },
      { h: 'Fun facts', x: 'Find your age in days or weeks and the weekday you were born.' },
    ],
    how: [
      { h: 'Pick a date of birth in Age Calculator.', x: 'Use the date picker or type the date.' },
      { h: 'Change the "Age on" date if you need to.', x: 'It starts at today.' },
      { h: 'Read the results.', x: 'Every figure updates as soon as either date changes.' },
    ],
    faqs: [
      { q: 'Does it use my time zone?', a: 'Today is taken from your device. The counting itself uses whole calendar days, so daylight saving never shifts the result.' },
      { q: 'Can it measure to a past date?', a: 'Yes, any date after the birth date.' },
      { q: 'Does it count the birth day itself?', a: 'No. Like ages in everyday use, the day of birth is day zero.' },
    ],
    entities: ['Date of birth', 'Leap year', 'Gregorian calendar', 'Birthday'],
    keywords: ['age calculator', 'how old am i', 'exact age calculator', 'age in days', 'next birthday countdown'],
    metaTitle: 'Age Calculator: Exact Age in Years, Months, Days',
    metaDescription: 'Work out an exact age in years, months and days, total days lived, the next birthday and the weekday you were born. Free and runs in your browser.',
  },
  {
    slug: 'date-difference-calculator',
    answer:
      'Date Difference Calculator counts the time between two dates in days, weeks, months and years, and the business days from Monday to Friday. Choose whether to include the end date. Public holidays are not taken off.',
    whatHeading: 'How are days between dates counted?',
    what: [
      { term: 'Including the end date', definition: 'From Monday to Friday is 4 days by default. Tick the box to count both days, which gives 5, as you would for a hotel stay counted in days rather than nights.' },
      { term: 'Business days', definition: 'Days from Monday to Friday. Saturdays and Sundays are skipped; national and local holidays are not, because they differ by country.' },
    ],
    why: [
      { h: 'Plan deadlines', x: 'See how many working days you really have.' },
      { h: 'Count time served', x: 'Contracts, notice periods and leave are often measured in days.' },
      { h: 'Order does not matter', x: 'If the end date comes first, the dates are swapped and you are told.' },
    ],
    how: [
      { h: 'Pick two dates in Date Difference Calculator.', x: 'The start date begins at today.' },
      { h: 'Choose whether to count the end date.', x: 'Tick the box to include both days.' },
      { h: 'Read the totals.', x: 'Days, weeks, months, decimal years, business days and weekend days.' },
    ],
    faqs: [
      { q: 'Are public holidays removed?', a: 'No. Subtract them yourself from the business day count.' },
      { q: 'How are months counted?', a: 'As whole calendar months, with leftover days shown separately.' },
      { q: 'Does daylight saving change the count?', a: 'No. Dates are counted as whole days, so clock changes have no effect.' },
    ],
    entities: ['Calendar day', 'Business day', 'Weekend', 'Gregorian calendar'],
    keywords: ['date difference calculator', 'days between dates', 'business days calculator', 'working days between dates', 'how many days until'],
    metaTitle: 'Date Difference Calculator: Days Between Dates',
    metaDescription: 'Count days, weeks, months and business days between two dates, with the option to include the end date. Free, private and runs in your browser.',
  },
  {
    slug: 'add-days-to-date',
    answer:
      'Add Days to a Date finds the date a number of days, business days, weeks, months or years before or after a start date, with the weekday. Adding a month to 31 January gives the last day of February.',
    whatHeading: 'How does adding months and business days work?',
    what: [
      { term: 'Months and years', definition: 'The same day number is kept in the new month. When that day does not exist, such as 31 February, the last day of the month is used and a note says so.' },
      { term: 'Business days', definition: 'Only Monday to Friday are counted. Weekends are skipped; public holidays are not.' },
    ],
    why: [
      { h: 'Find a deadline', x: 'Work out a due date such as 30 days or 10 working days from today.' },
      { h: 'Go backwards too', x: 'Subtract to find a start date from an end date.' },
      { h: 'Know the weekday', x: 'Every result shows the weekday and the ISO date.' },
    ],
    how: [
      { h: 'Pick a start date in Add Days to a Date.', x: 'It begins at today.' },
      { h: 'Choose add or subtract and an amount.', x: 'Whole numbers up to 100,000.' },
      { h: 'Pick the unit.', x: 'Days, business days, weeks, months or years.' },
    ],
    faqs: [
      { q: 'Does it skip public holidays?', a: 'No, only Saturdays and Sundays.' },
      { q: 'What is 29 February plus one year?', a: '28 February of the next year, because 29 February does not exist in it.' },
      { q: 'Can I add hours?', a: 'No. It works in whole days. For times across zones, try the [Time Zone Converter](/tools/time-zone-converter).' },
    ],
    entities: ['Calendar', 'Business day', 'ISO 8601', 'Deadline'],
    keywords: ['add days to date', 'date calculator', 'add business days', 'days from today', 'subtract days from date'],
    metaTitle: 'Add Days to a Date: Days, Business Days, Months',
    metaDescription: 'Add or subtract days, business days, weeks, months or years from any date and get the result with its weekday. Free and runs in your browser.',
  },
  {
    slug: 'time-zone-converter',
    answer:
      'Time Zone Converter turns a date and time in one zone into the local time in as many other zones as you list, with UTC offsets and the difference in hours. Daylight saving is handled by your browser\'s own time zone database.',
    whatHeading: 'How does time zone conversion work?',
    what: [
      { term: 'IANA time zones', definition: 'Names such as Europe/London or Asia/Dhaka carry every past and planned clock change for a place, so the offset is right for the date you pick. You can also type just a city, such as Tokyo.' },
      { term: 'Skipped times', definition: 'When clocks jump forward, an hour does not exist that day. If you pick a time inside it, the table says so and uses the moment one hour later.' },
    ],
    why: [
      { h: 'Plan meetings', x: 'See one time across every office or friend at once.' },
      { h: 'Right on the date', x: 'Offsets come from the date you choose, not today, so daylight saving changes are counted.' },
      { h: 'Export', x: 'Download the table as CSV.' },
    ],
    how: [
      { h: 'Pick a date and time in Time Zone Converter.', x: 'Type the time as 09:30, 21:30 or 9:30 pm.' },
      { h: 'Choose the zone it is in.', x: 'It starts at your own zone.' },
      { h: 'List the zones to convert to.', x: 'One per line, as zone names or cities.' },
    ],
    faqs: [
      { q: 'Where do the zone rules come from?', a: 'From the time zone data built into your browser, which is updated with the browser.' },
      { q: 'Can I type a city instead of a zone name?', a: 'Yes, if it is the city a zone is named after, such as New York, Kolkata or Sydney.' },
      { q: 'How many zones can I list?', a: 'Up to 60 at once.' },
    ],
    entities: ['Coordinated Universal Time', 'IANA time zone database', 'Daylight saving time', 'UTC offset'],
    keywords: ['time zone converter', 'time zone calculator', 'meeting planner', 'utc converter', 'world clock converter'],
    metaTitle: 'Time Zone Converter: One Time in Many Zones',
    metaDescription: 'Convert a date and time from one time zone to many others at once, with UTC offsets and daylight saving handled. Free and runs in your browser.',
  },
  {
    slug: 'unit-converter',
    answer:
      'Unit Converter changes a value between units of length, mass, temperature, volume, area, speed, time, data size, pressure and energy. It shows your chosen result large and the value in every other unit of the category below.',
    whatHeading: 'Which units does it cover?',
    what: [
      { term: 'US and UK volumes', definition: 'A US gallon is about 3.785 litres and a UK gallon 4.546 litres. Pints differ too, so both sets are listed separately.' },
      { term: 'SI and binary data sizes', definition: 'A kilobyte (kB) is 1,000 bytes; a kibibyte (KiB) is 1,024. Drive makers use the first, many operating systems the second, which is why a new drive looks smaller than its label.' },
    ],
    why: [
      { h: 'Every unit at once', x: 'No need to convert one pair at a time.' },
      { h: 'Exact factors', x: 'Units use their official definitions, such as an inch being exactly 2.54 cm.' },
      { h: 'Readable numbers', x: 'Up to ten significant digits, with scientific notation for very large or tiny values.' },
    ],
    how: [
      { h: 'Pick a category in Unit Converter.', x: 'Length, mass, temperature, volume, area, speed, time, data size, pressure or energy.' },
      { h: 'Choose the units and type a value.', x: 'Pick the from and to units.' },
      { h: 'Read the result.', x: 'The list below shows the value in every unit of that category.' },
    ],
    faqs: [
      { q: 'How long is a month or year here?', a: 'Averages over the Gregorian calendar: a year is 365.2425 days and a month a twelfth of that.' },
      { q: 'Can temperatures go below absolute zero?', a: 'No. Values colder than 0 K are refused.' },
      { q: 'Is a calorie a food Calorie?', a: 'No. Food labels use kilocalories (kcal), which are listed separately.' },
    ],
    entities: ['International System of Units', 'Imperial units', 'US customary units', 'Kibibyte'],
    keywords: ['unit converter', 'metric converter', 'conversion calculator', 'celsius to fahrenheit', 'kg to lbs', 'mb to gb'],
    metaTitle: 'Unit Converter: Length, Weight, Temperature and More',
    metaDescription: 'Convert length, mass, temperature, volume, area, speed, time, data size, pressure and energy, shown in every unit at once. Free and in your browser.',
  },
  {
    slug: 'bmi-calculator',
    answer:
      'BMI Calculator works out body mass index from height and weight in metric or imperial units, gives the World Health Organization category for adults, and shows the healthy weight range for your height. BMI is a screening number, not a diagnosis.',
    whatHeading: 'What is BMI?',
    what: [
      { term: 'Body mass index', definition: 'Weight in kilograms divided by height in metres squared. A BMI from 18.5 to 24.9 is the healthy range for adults; 25 to 29.9 is overweight and 30 or more is obesity.' },
      { term: 'Its limits', definition: 'BMI cannot tell muscle from fat, and it does not apply to children, teenagers or pregnancy. Some health bodies use lower cut-offs for people of Asian descent.' },
    ],
    why: [
      { h: 'Quick check', x: 'A common first number doctors and insurers ask for.' },
      { h: 'Target range', x: 'See the weight range that gives a healthy BMI at your height.' },
      { h: 'Private', x: 'Your height and weight never leave the browser.' },
    ],
    how: [
      { h: 'Choose units in BMI Calculator.', x: 'Metric (cm and kg) or imperial (feet, inches and pounds).' },
      { h: 'Enter height and weight.', x: 'Unrealistic values are flagged.' },
      { h: 'Read your BMI.', x: 'The category and healthy range are shown below it.' },
    ],
    faqs: [
      { q: 'Is BMI accurate for athletes?', a: 'Often not. Muscle is heavy, so a fit person can read as overweight.' },
      { q: 'Can I use it for a child?', a: 'No. Children need age and sex percentile charts.' },
      { q: 'Should I act on the result?', a: 'Talk to a doctor. BMI is one screening number among many.' },
    ],
    entities: ['Body mass index', 'World Health Organization', 'Obesity', 'Healthy weight'],
    keywords: ['bmi calculator', 'body mass index calculator', 'healthy weight calculator', 'bmi chart', 'bmi metric'],
    metaTitle: 'BMI Calculator: Body Mass Index, Metric or Imperial',
    metaDescription: 'Work out your body mass index in metric or imperial units, with the WHO adult category and the healthy weight range for your height. Free and private.',
  },
  {
    slug: 'calorie-calculator',
    answer:
      'Calorie Calculator estimates the calories you burn each day from sex, age, height, weight and activity, using the Mifflin-St Jeor equation, and gives targets to keep, lose or gain weight. Treat it as an estimate: real needs vary by about 10%.',
    whatHeading: 'How are daily calories estimated?',
    what: [
      { term: 'BMR', definition: 'Basal metabolic rate is the energy used at rest. Mifflin-St Jeor: 10 × kg + 6.25 × cm - 5 × age, plus 5 for men or minus 161 for women.' },
      { term: 'TDEE', definition: 'Total daily energy expenditure multiplies BMR by an activity factor from 1.2 (sedentary) to 1.9 (very active).' },
    ],
    why: [
      { h: 'Set a starting target', x: 'A reasonable first number to adjust from real results.' },
      { h: 'Safe deficits', x: 'Targets below 1,200 kcal for women or 1,500 for men are flagged as not advised without medical advice.' },
      { h: 'Metric or imperial', x: 'Enter centimetres and kilograms, or feet, inches and pounds.' },
    ],
    how: [
      { h: 'Enter your details in Calorie Calculator.', x: 'Sex, age, height and weight.' },
      { h: 'Pick your activity level.', x: 'Choose the one that fits a typical week.' },
      { h: 'Read the targets.', x: 'Maintain, lose or gain at about 0.25 to 1 kg a week.' },
    ],
    faqs: [
      { q: 'How accurate is it?', a: 'For most people within about 10%. Track your weight for a few weeks and adjust.' },
      { q: 'Is it suitable in pregnancy?', a: 'No. It is not advice for pregnancy, illness or eating disorders.' },
      { q: 'Why does it ask for sex?', a: 'The equation was built on biological sex and uses a different constant for each.' },
    ],
    entities: ['Mifflin-St Jeor equation', 'Basal metabolic rate', 'Total daily energy expenditure', 'Kilocalorie'],
    keywords: ['calorie calculator', 'tdee calculator', 'bmr calculator', 'maintenance calories', 'calorie deficit calculator'],
    metaTitle: 'Calorie Calculator: TDEE and BMR (Mifflin-St Jeor)',
    metaDescription: 'Estimate daily calories to maintain, lose or gain weight from age, sex, height, weight and activity, using Mifflin-St Jeor. Free and in your browser.',
  },
  {
    slug: 'sales-tax-calculator',
    answer:
      'Sales Tax and VAT Calculator adds tax to a net price or takes it out of a gross price, at any rate, for VAT, GST or US sales tax. It shows the net amount, the tax and the gross amount side by side.',
    whatHeading: 'How do you remove tax from a price?',
    what: [
      { term: 'Adding tax', definition: 'Gross = net × (1 + rate). 100 plus 20% VAT is 120.' },
      { term: 'Removing tax', definition: 'Net = gross ÷ (1 + rate). Taking VAT out of 120 at 20% gives 100, not 96, because the tax was charged on the net price.' },
    ],
    why: [
      { h: 'Invoices and receipts', x: 'Split a tax-inclusive price into net and tax for your books.' },
      { h: 'Avoid a common mistake', x: 'Removing tax is not the same as taking the rate off; the calculator does it correctly.' },
      { h: 'Any rate, any currency', x: 'Works for any VAT, GST or sales tax rate.' },
    ],
    how: [
      { h: 'Choose add or remove in Sales Tax and VAT Calculator.', x: 'Add tax to a net price, or remove it from a gross price.' },
      { h: 'Enter the amount and rate.', x: 'Set your currency symbol if it is not $.' },
      { h: 'Read net, tax and gross.', x: 'Copy any line with its Copy button.' },
    ],
    faqs: [
      { q: 'Why is removing 20% VAT not the same as 20% off?', a: 'The tax was 20% of the net price, which is smaller than the gross. So the tax is one sixth of a 20% VAT-inclusive price.' },
      { q: 'Does it know my local rate?', a: 'No. Type the rate that applies to you.' },
      { q: 'Does it handle several taxes at once?', a: 'Add the rates together if they apply to the same base; compound taxes need two runs.' },
    ],
    entities: ['Value-added tax', 'Goods and services tax', 'Sales tax', 'Invoice'],
    keywords: ['vat calculator', 'sales tax calculator', 'gst calculator', 'reverse vat calculator', 'remove vat from price'],
    metaTitle: 'Sales Tax and VAT Calculator: Add or Remove Tax',
    metaDescription: 'Add VAT, GST or sales tax to a net price, or remove it from a gross price, and see net, tax and gross amounts. Free and runs in your browser.',
  },
  {
    slug: 'profit-margin-calculator',
    answer:
      'Profit Margin Calculator works out profit, gross margin and markup from a cost and a selling price. It can also work backwards to the price you need for a target margin or markup. A 50% markup is only a 33.33% margin.',
    whatHeading: 'What is the difference between margin and markup?',
    what: [
      { term: 'Gross margin', definition: 'Profit as a share of the selling price. Cost 40, price 65: profit 25, margin 38.46%.' },
      { term: 'Markup', definition: 'Profit as a share of the cost. The same sale is a 62.5% markup.' },
    ],
    why: [
      { h: 'Price correctly', x: 'Mixing up margin and markup is a common way to underprice.' },
      { h: 'Work backwards', x: 'Get the exact price that hits your target margin.' },
      { h: 'Any currency', x: 'Set your own symbol; amounts show to two decimals.' },
    ],
    how: [
      { h: 'Choose what you know in Profit Margin Calculator.', x: 'Cost and price, cost and target margin, or cost and target markup.' },
      { h: 'Enter the numbers.', x: 'The fields change to match your choice.' },
      { h: 'Read price, profit, margin and markup.', x: 'All four are shown every time.' },
    ],
    faqs: [
      { q: 'Can a margin be 100%?', a: 'No. That would need an infinite price. Targets must be below 100%.' },
      { q: 'What if the cost is zero?', a: 'Markup is not defined, and the calculator says so.' },
      { q: 'Is this net profit?', a: 'No, gross: it only counts the cost you enter, not overheads or tax.' },
    ],
    entities: ['Gross margin', 'Markup', 'Cost of goods sold', 'Pricing'],
    keywords: ['profit margin calculator', 'markup calculator', 'gross margin calculator', 'margin vs markup', 'pricing calculator'],
    metaTitle: 'Profit Margin Calculator: Margin, Markup, Price',
    metaDescription: 'Work out profit, margin and markup from cost and price, or the price you need for a target margin or markup. Free and runs in your browser.',
  },
  {
    slug: 'roman-numeral-converter',
    answer:
      'Roman Numeral Converter turns whole numbers from 1 to 3999 into Roman numerals and Roman numerals back into numbers. It checks numerals strictly against the standard form, and it converts several at once when you put one per line.',
    whatHeading: 'How do Roman numerals work?',
    what: [
      { term: 'The letters', definition: 'I is 1, V 5, X 10, L 50, C 100, D 500 and M 1000. A smaller letter before a larger one is subtracted, so IV is 4 and XC is 90.' },
      { term: 'Standard form', definition: 'Only six subtractive pairs are allowed (IV, IX, XL, XC, CD, CM) and no letter repeats more than three times. So 4 is IV, never IIII, and 99 is XCIX, not IC.' },
    ],
    why: [
      { h: 'Dates and titles', x: 'Write years for film credits, cornerstones or tattoos correctly.' },
      { h: 'Catch errors', x: 'Non-standard numerals are refused with an explanation.' },
      { h: 'Bulk lists', x: 'Convert a whole list of chapter or page numbers at once.' },
    ],
    how: [
      { h: 'Type a number or numeral in Roman Numeral Converter.', x: 'For example 2024 or MMXXIV.' },
      { h: 'Add more lines if you like.', x: 'Each line is converted on its own; numbers and numerals can be mixed.' },
      { h: 'Copy the result.', x: 'It updates as you type.' },
    ],
    faqs: [
      { q: 'Why only up to 3999?', a: 'Standard Roman numerals have no letter above M, and M may repeat only three times. Larger numbers used special overlines that are not part of the standard form.' },
      { q: 'Is there a Roman numeral for zero?', a: 'No. The Romans had no numeral for zero.' },
      { q: 'Does lower case work?', a: 'Yes. mmxxiv is read the same as MMXXIV.' },
    ],
    entities: ['Roman numerals', 'Subtractive notation', 'Ancient Rome', 'Numeral system'],
    keywords: ['roman numeral converter', 'roman numerals', 'number to roman numerals', 'roman numerals to numbers', 'year in roman numerals'],
    metaTitle: 'Roman Numeral Converter: Numbers to Roman and Back',
    metaDescription: 'Convert numbers from 1 to 3999 into Roman numerals and back, with strict checking and several conversions at once. Free and runs in your browser.',
  },
  {
    slug: 'number-to-words',
    answer:
      'Number to Words writes any number up to 999 trillion in English words, as a money amount, and in cheque style such as "One hundred twenty-three dollars and 45/100". Currency names are editable, and money is rounded to the nearest cent.',
    whatHeading: 'How are numbers written in words?',
    what: [
      { term: 'American style', definition: 'Numbers are written without "and": 123 is one hundred twenty-three. Decimals are read digit by digit after "point".' },
      { term: 'Cheque style', definition: 'The whole amount in words with a capital first letter, then the cents as a fraction of 100, which is the usual way to write the amount line on a cheque.' },
    ],
    why: [
      { h: 'Write cheques', x: 'Get the amount line right without spelling mistakes.' },
      { h: 'Invoices and contracts', x: 'Many legal documents state amounts in words as well as figures.' },
      { h: 'Your currency', x: 'Change dollars and cents to pounds and pence, euros, taka and paisa or anything else.' },
    ],
    how: [
      { h: 'Type a number in Number to Words.', x: 'Commas and a leading currency sign are fine.' },
      { h: 'Set the currency names.', x: 'The main unit and the smaller unit, in the plural.' },
      { h: 'Copy the version you need.', x: 'In words, as money, or cheque style.' },
    ],
    faqs: [
      { q: 'What is the largest number it handles?', a: '999,999,999,999,999, just under one quadrillion.' },
      { q: 'How are cents rounded?', a: 'To the nearest cent, with half a cent rounding up.' },
      { q: 'Can it write negative numbers?', a: 'Yes, in words with "minus". A cheque amount cannot be negative, so cheque style is not shown for them.' },
    ],
    entities: ['Cheque', 'English numerals', 'Currency', 'Invoice'],
    keywords: ['number to words', 'amount in words', 'cheque writing', 'spell number', 'number to text converter'],
    metaTitle: 'Number to Words: Spell Numbers and Cheque Amounts',
    metaDescription: 'Write any number up to 999 trillion in English words, as money and in cheque style like "and 45/100". Free, private and runs in your browser.',
  },
  {
    slug: 'random-number-generator',
    answer:
      'Random Number Generator picks whole numbers or decimals in any range, up to 10,000 at a time, with or without repeats. It uses your browser\'s cryptographically secure random source with rejection sampling, so every number in the range is equally likely.',
    whatHeading: 'How random are the numbers?',
    what: [
      { term: 'Secure randomness', definition: 'Numbers come from crypto.getRandomValues, the same source browsers use for encryption keys, not a predictable formula.' },
      { term: 'No bias', definition: 'Rejection sampling throws away the few raw values that would make some numbers slightly more likely, so a range of 1 to 6 is a fair die.' },
    ],
    why: [
      { h: 'Fair draws', x: 'Pick raffle winners or lottery-style numbers with no repeats.' },
      { h: 'Test data', x: 'Generate thousands of values and copy or download them.' },
      { h: 'Flexible output', x: 'Sort the list and separate with new lines, commas or spaces.' },
    ],
    how: [
      { h: 'Set the range in Random Number Generator.', x: 'Type a minimum and maximum.' },
      { h: 'Choose how many and what kind.', x: 'Whole numbers or decimals, and tick No repeats if each must be unique.' },
      { h: 'Press Generate.', x: 'Press again for a fresh set.' },
    ],
    faqs: [
      { q: 'Can I get more unique numbers than the range holds?', a: 'No. Asking for 20 unique numbers from 1 to 10 gives a clear error.' },
      { q: 'Is it fit for legal lotteries?', a: 'The randomness is strong, but regulated draws usually need audited equipment. Check the rules that apply to you.' },
      { q: 'Are the numbers sent anywhere?', a: 'No. They are made in this browser tab.' },
    ],
    entities: ['Random number generation', 'Web Crypto API', 'Rejection sampling', 'Lottery'],
    keywords: ['random number generator', 'random number picker', 'rng', 'random number between 1 and 100', 'unique random numbers'],
    metaTitle: 'Random Number Generator: Secure, No Repeats',
    metaDescription: 'Pick secure random whole numbers or decimals in any range, up to 10,000 at once, with or without repeats. Free and runs in your browser.',
  },
  {
    slug: 'scientific-calculator',
    answer:
      'Scientific Calculator works out a typed expression as you type: brackets, powers, roots, trigonometry in degrees or radians, logarithms, factorials and percentages. It reads the expression with its own parser and never runs it as code, so it is safe to paste anything.',
    whatHeading: 'What can you type?',
    what: [
      { term: 'Operators', definition: '+ - * / ^ and %, with brackets. A % right after a number means per cent (15% is 0.15); between two numbers it is the remainder (10 % 3 is 1). 2pi and 3(4 + 1) multiply without a star.' },
      { term: 'Functions and constants', definition: 'sin, cos, tan, asin, acos, atan, sqrt, cbrt, log (base 10), ln, exp, abs, round, floor and ceil, the constants pi and e, and factorial (!) up to 170!.' },
    ],
    why: [
      { h: 'See the whole sum', x: 'Edit any part of a long calculation instead of starting again.' },
      { h: 'Clean answers', x: 'Results are shown to 12 significant digits, so 0.1 + 0.2 is 0.3 and sin(30) in degrees is 0.5.' },
      { h: 'Clear errors', x: 'Division by zero, an unclosed bracket or the square root of a negative number each get a plain message.' },
    ],
    how: [
      { h: 'Type a calculation in Scientific Calculator.', x: 'For example (1 + sqrt(5)) / 2.' },
      { h: 'Pick degrees or radians.', x: 'This affects the trigonometry functions only.' },
      { h: 'Read the result.', x: 'It updates as you type; use Copy to take it.' },
    ],
    faqs: [
      { q: 'What order are operations done in?', a: 'Brackets and functions first, then powers and factorials, then multiplication, division and remainder, then addition and subtraction. Powers go right to left, so 2^3^2 is 512, and -2^2 is -4.' },
      { q: 'Does it use eval?', a: 'No. A small parser reads the numbers and operators itself, so nothing you type can run as code.' },
      { q: 'Why does tan(90) give an error?', a: 'In degrees, tan(90) is undefined, so the calculator says so instead of showing a huge number.' },
    ],
    entities: ['Order of operations', 'Trigonometry', 'Logarithm', 'Factorial'],
    keywords: ['scientific calculator', 'online calculator', 'expression calculator', 'trig calculator', 'square root calculator'],
    metaTitle: 'Scientific Calculator: Type Any Expression',
    metaDescription: 'Type a calculation with brackets, powers, roots, trig, logs, factorials and percentages, and get the answer as you type. Free and runs in your browser.',
  },
  {
    slug: 'fuel-cost-calculator',
    answer:
      'Fuel Cost Calculator works out how much fuel a trip uses and what it costs, from the distance, your car\'s fuel economy and the fuel price. It handles litres per 100 km, km per litre, US and UK miles per gallon, return trips and splitting the cost.',
    whatHeading: 'How is trip fuel cost worked out?',
    what: [
      { term: 'Fuel economy units', definition: 'Litres per 100 km counts fuel per distance; km per litre and miles per gallon count distance per fuel. A UK gallon is about 20% bigger than a US one, so UK MPG figures look higher for the same car.' },
      { term: 'The sum', definition: 'Fuel used = distance × consumption, converted to the unit the price is quoted in, then multiplied by the price.' },
    ],
    why: [
      { h: 'Budget a road trip', x: 'Know the fuel bill before you set off.' },
      { h: 'Share costs fairly', x: 'Split the total between passengers.' },
      { h: 'Mix units freely', x: 'Distance in miles, economy in L/100 km and price per litre all work together.' },
    ],
    how: [
      { h: 'Enter the distance in Fuel Cost Calculator.', x: 'In kilometres or miles. Tick Return trip to double it.' },
      { h: 'Enter fuel economy and price.', x: 'Pick the units your car and the pump use.' },
      { h: 'Read the cost.', x: 'Add people to split it, and see fuel used and cost per km or mile.' },
    ],
    faqs: [
      { q: 'Does it include tolls or wear?', a: 'No, only fuel.' },
      { q: 'Which MPG should I choose?', a: 'US MPG for figures from the United States; UK MPG for figures from the UK.' },
      { q: 'Does it work for electric cars?', a: 'Not directly; it only handles liquid fuel units.' },
    ],
    entities: ['Fuel economy', 'Miles per gallon', 'Litres per 100 kilometres', 'Gasoline'],
    keywords: ['fuel cost calculator', 'gas cost calculator', 'trip cost calculator', 'petrol cost calculator', 'mpg calculator'],
    metaTitle: 'Fuel Cost Calculator: Trip Petrol or Gas Cost',
    metaDescription: 'Work out the fuel cost of a trip from distance, fuel economy and price, in L/100 km, km/L or US and UK MPG, and split it between people. Free.',
  },
  {
    slug: 'pace-calculator',
    answer:
      'Running Pace Calculator works out your pace from a distance and time, a finish time from a pace, or how far you go in a given time. It shows pace per km and per mile, speed, and even-pace finish times for the 5K, 10K, half and full marathon.',
    whatHeading: 'What is running pace?',
    what: [
      { term: 'Pace', definition: 'The time it takes to cover one kilometre or one mile, written as minutes and seconds. A 10K in 55 minutes is 5:30 per km.' },
      { term: 'Predictions', definition: 'Times at other distances assume you hold the same pace the whole way, which gets harder the longer the race.' },
    ],
    why: [
      { h: 'Plan a race', x: 'Find the pace needed for a target finish time.' },
      { h: 'Read training runs', x: 'Turn a watch time and distance into pace and speed.' },
      { h: 'Km or miles', x: 'Enter either; both are shown.' },
    ],
    how: [
      { h: 'Choose what to work out in Running Pace Calculator.', x: 'Pace, finish time or distance.' },
      { h: 'Pick a distance and enter the time or pace.', x: 'Use a preset race or your own distance. Times are h:mm:ss or mm:ss; pace is mm:ss.' },
      { h: 'Read the results.', x: 'Pace, speed, time, distance and predicted race times.' },
    ],
    faqs: [
      { q: 'How long is a marathon here?', a: '42.195 km, and a half marathon 21.0975 km.' },
      { q: 'How do I type 25 minutes?', a: 'As 25:00 or 0:25:00.' },
      { q: 'Are the predictions accurate?', a: 'They are even-pace figures, not race predictions; most runners slow over longer distances.' },
    ],
    entities: ['Running pace', 'Marathon', 'Half marathon', '5K run'],
    keywords: ['pace calculator', 'running pace calculator', 'marathon pace calculator', 'min per km calculator', 'race time calculator'],
    metaTitle: 'Running Pace Calculator: Pace, Time and Distance',
    metaDescription: 'Work out running pace from distance and time, a finish time from a pace, or distance covered, in km or miles, with 5K to marathon times. Free.',
  },
]
