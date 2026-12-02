import type { FormulaTool } from "./index";

// Months to clear a card balance with a fixed payment (standard amortization solved for n).
const PAYOFF_N = "-ln(1 - apr / 1200 * balance / payment) / ln(1 + apr / 1200)";
const COVERS = "payment > balance * apr / 1200";

export const MONEY_FORMULAS: FormulaTool[] = [
  {
    slug: "profit-margin-calculator",
    cluster: "finance",
    keyword: "profit margin calculator",
    volume: 135000,
    secondary: ["gross margin calculator", "margin calculator"],
    params: {
      inputs: [
        { key: "cost", label: "Cost", format: "currency", default: 60, min: 0, step: 1 },
        { key: "revenue", label: "Selling price (revenue)", format: "currency", default: 100, min: 0.01, step: 1 },
      ],
      outputs: [
        { key: "margin", label: "Profit margin", unit: "%", expr: "(revenue - cost) / revenue * 100", decimals: 2 },
        { key: "profit", label: "Profit", format: "currency", expr: "revenue - cost", decimals: 2 },
        { key: "markup", label: "Markup on cost", unit: "%", expr: "if(cost > 0, (revenue - cost) / cost * 100, 0)", decimals: 2 },
      ],
      summary: "Selling for {revenue} with a cost of {cost} leaves {profit} profit, a {margin}% margin",
      formula: "Margin % = (revenue − cost) ÷ revenue × 100",
    },
    formula: {
      subject: "the profit margin on a product or job",
      examples: [
        { title: "T-shirt costing $8, sold for $25", values: { cost: 8, revenue: 25 } },
        { title: "Catering job: $1,850 costs, $3,200 invoice", values: { cost: 1850, revenue: 3200 } },
        { title: "Reseller: bought for $140, sold for $165", values: { cost: 140, revenue: 165 } },
      ],
    },
    editorial: {
      intro: "See how much of every sale you keep. Enter what an item or job costs you and what you sell it for, and this profit margin calculator shows the profit, the margin as a percentage of the price, and the markup on cost, which people often mix up with margin.",
      faq: [
        { q: "What is the difference between margin and markup?", a: "Margin is profit as a share of the selling price; markup is profit as a share of the cost. Buying at $60 and selling at $100 is a 40% margin but a 66.67% markup." },
        { q: "What is a good profit margin?", a: "It depends on the industry. Grocery stores often run net margins of a few percent, while software and consulting can keep far more. Compare yourself with businesses like yours, not with an overall average." },
        { q: "Is this gross or net margin?", a: "Whatever costs you enter. Enter only the cost of the goods to get gross margin; include rent, wages and other overheads to get net margin." },
      ],
    },
    checks: [{ values: { cost: 60, revenue: 100 }, expect: { margin: 40, profit: 40, markup: 66.67 } }],
  },
  {
    slug: "markup-calculator",
    cluster: "finance",
    keyword: "markup calculator",
    volume: 60000,
    secondary: ["markup percentage calculator", "selling price calculator"],
    params: {
      inputs: [
        { key: "cost", label: "Cost", format: "currency", default: 25, min: 0, step: 1 },
        { key: "markup", label: "Markup", unit: "%", default: 60, min: 0, step: 5 },
      ],
      outputs: [
        { key: "price", label: "Selling price", format: "currency", expr: "cost * (1 + markup / 100)", decimals: 2 },
        { key: "profit", label: "Profit per item", format: "currency", expr: "price - cost", decimals: 2 },
        { key: "margin", label: "Profit margin", unit: "%", expr: "if(price > 0, profit / price * 100, 0)", decimals: 2 },
      ],
      summary: "A {markup}% markup on {cost} gives a price of {price}, a {margin}% margin",
      formula: "Price = cost × (1 + markup ÷ 100)",
    },
    formula: {
      subject: "a selling price from your cost and markup",
      examples: [
        { title: "Retail keystone: 100% markup on $18", values: { cost: 18, markup: 100 } },
        { title: "Restaurant dish costing $4.20 at 250% markup", values: { cost: 4.2, markup: 250 } },
        { title: "Contractor materials: $2,400 at 20% markup", values: { cost: 2400, markup: 20 } },
      ],
    },
    editorial: {
      intro: "Price a product from what it costs you. Enter the cost and the markup you want, and this markup calculator gives the selling price, the profit on each sale and the margin that price works out to. Useful for retail pricing, quotes and menus.",
      faq: [
        { q: "How do I calculate markup?", a: "Multiply the cost by one plus the markup as a decimal. A 60% markup on $25 is $25 × 1.6 = $40." },
        { q: "What markup gives a 50% margin?", a: "A 100% markup, known in retail as keystone pricing: double the cost and half of the selling price is profit." },
        { q: "Why is my margin lower than my markup?", a: "Markup is measured against the smaller cost figure and margin against the larger price, so the same profit is always a smaller percentage as margin." },
      ],
    },
    checks: [{ values: { cost: 25, markup: 60 }, expect: { price: 40, profit: 15, margin: 37.5 } }],
  },
  {
    slug: "break-even-calculator",
    cluster: "finance",
    keyword: "break even calculator",
    volume: 40000,
    secondary: ["break even point calculator", "break even analysis"],
    params: {
      inputs: [
        { key: "fixed", label: "Fixed costs", format: "currency", default: 5000, min: 0, step: 100 },
        { key: "price", label: "Price per unit", format: "currency", default: 50, min: 0, step: 1 },
        { key: "variable", label: "Variable cost per unit", format: "currency", default: 30, min: 0, step: 1 },
      ],
      outputs: [
        { key: "contribution", label: "Profit per unit (contribution)", format: "currency", expr: "price - variable", decimals: 2 },
        { key: "units", label: "Break-even units", format: "integer", expr: "if(contribution > 0, ceil(fixed / contribution), 0)" },
        { key: "revenue", label: "Break-even revenue", format: "currency", expr: "units * price", decimals: 2 },
      ],
      summary: "With {fixed} of fixed costs and {contribution} profit per unit, you break even after {units} units, or {revenue} in sales",
      verdict: { of: "contribution", bands: [{ below: 0.005, text: "every sale loses money, so you never break even: raise the price or cut the variable cost" }, { text: "each sale after that is profit" }] },
      formula: "Break-even units = fixed costs ÷ (price − variable cost per unit)",
    },
    formula: {
      subject: "how many sales it takes to cover your costs",
      examples: [
        { title: "Food truck: $3,200 a month fixed, $12 meals costing $4.50", values: { fixed: 3200, price: 12, variable: 4.5 } },
        { title: "Online course: $8,000 to make, $199 price, $15 fees", values: { fixed: 8000, price: 199, variable: 15 } },
        { title: "Candle shop: $1,500 setup, $28 candles costing $11", values: { fixed: 1500, price: 28, variable: 11 } },
      ],
    },
    editorial: {
      intro: "Find out how many units you need to sell before a product or business starts making money. Enter your fixed costs (rent, equipment, salaries), the price you charge and the variable cost of each unit, and the break even calculator shows the units and sales revenue it takes to cover everything.",
      faq: [
        { q: "What counts as a fixed cost?", a: "Costs that stay the same however much you sell: rent, insurance, software, salaries and equipment. Variable costs rise with each sale, such as materials, packaging, shipping and payment fees." },
        { q: "How can I lower my break-even point?", a: "Raise the price, cut the variable cost per unit, or reduce fixed costs. A higher profit per unit has the biggest effect, because every sale covers more of the fixed costs." },
        { q: "Why is the answer rounded up?", a: "You cannot sell part of a unit, so the calculator rounds up to the first whole unit at which costs are fully covered." },
      ],
    },
    checks: [
      { values: { fixed: 5000, price: 50, variable: 30 }, expect: { contribution: 20, units: 250, revenue: 12500, verdict: "each sale after that is profit" } },
      { values: { fixed: 5000, price: 20, variable: 30 }, expect: { units: 0 } },
    ],
  },
  {
    slug: "hourly-to-salary-calculator",
    cluster: "finance",
    keyword: "hourly to salary calculator",
    volume: 110000,
    secondary: ["hourly wage to annual salary", "hourly to yearly calculator"],
    primaryOutput: "annual",
    params: {
      inputs: [
        { key: "hourly", label: "Hourly rate", format: "currency", default: 25, min: 0, step: 0.25 },
        { key: "hours", label: "Hours per week", default: 40, min: 1, max: 100, step: 1 },
        { key: "weeks", label: "Paid weeks per year", default: 52, min: 1, max: 52, step: 1 },
      ],
      outputs: [
        { key: "annual", label: "Annual salary", format: "currency", expr: "hourly * hours * weeks", decimals: 2 },
        { key: "monthly", label: "Monthly pay", format: "currency", expr: "annual / 12", decimals: 2 },
        { key: "biweekly", label: "Biweekly paycheck", format: "currency", expr: "annual / 26", decimals: 2 },
        { key: "weekly", label: "Weekly pay", format: "currency", expr: "hourly * hours", decimals: 2 },
      ],
      summary: "{hourly} an hour at {hours} hours a week for {weeks} weeks is {annual} a year",
      formula: "Annual pay = hourly rate × hours per week × paid weeks",
    },
    formula: {
      subject: "your yearly salary from an hourly wage",
      examples: [
        { title: "$17.50 an hour, part-time 25 hours", values: { hourly: 17.5, hours: 25, weeks: 52 } },
        { title: "$32 an hour with 2 unpaid weeks off", values: { hourly: 32, hours: 40, weeks: 50 } },
        { title: "$45 an hour, 45 hours a week", values: { hourly: 45, hours: 45, weeks: 52 } },
      ],
    },
    editorial: {
      intro: "Convert an hourly wage into a yearly salary, plus monthly, biweekly and weekly pay. Enter your rate, the hours you work each week and the weeks you are paid for. Use 52 weeks if your holidays are paid, or fewer if you take unpaid time off. All figures are before tax.",
      faq: [
        { q: "How do I convert hourly pay to salary?", a: "Multiply the hourly rate by the hours per week and by the paid weeks per year. A full-time year is usually 40 × 52 = 2,080 hours, so $25 an hour is $52,000." },
        { q: "Does this include overtime?", a: "Only if you include the extra hours. Overtime is usually paid at 1.5 times the normal rate, so for a precise figure use the overtime calculator for those hours." },
        { q: "Is this before or after tax?", a: "Before tax. Take-home pay is lower once income tax, Social Security, Medicare and any benefit deductions come out." },
      ],
    },
    checks: [{ values: { hourly: 25, hours: 40, weeks: 52 }, expect: { annual: 52000, monthly: 4333.33, biweekly: 2000, weekly: 1000 } }],
  },
  {
    slug: "overtime-calculator",
    cluster: "finance",
    keyword: "overtime calculator",
    volume: 49000,
    secondary: ["time and a half calculator", "overtime pay calculator"],
    primaryOutput: "total",
    params: {
      inputs: [
        { key: "rate", label: "Regular hourly rate", format: "currency", default: 20, min: 0, step: 0.25 },
        { key: "regular", label: "Regular hours", default: 40, min: 0, max: 80, step: 1 },
        { key: "overtime", label: "Overtime hours", default: 10, min: 0, max: 80, step: 0.5 },
        { key: "multiplier", label: "Overtime rate", default: 1.5, options: [{ value: 1.5, label: "Time and a half (1.5×)" }, { value: 2, label: "Double time (2×)" }] },
      ],
      outputs: [
        { key: "otRate", label: "Overtime hourly rate", format: "currency", expr: "rate * multiplier", decimals: 2 },
        { key: "otPay", label: "Overtime pay", format: "currency", expr: "otRate * overtime", decimals: 2 },
        { key: "regularPay", label: "Regular pay", format: "currency", expr: "rate * regular", decimals: 2 },
        { key: "total", label: "Total pay", format: "currency", expr: "regularPay + otPay", decimals: 2 },
      ],
      summary: "{overtime} overtime hours at {otRate} adds {otPay}, for {total} in total",
      formula: "Overtime pay = hourly rate × overtime rate × overtime hours",
    },
    formula: {
      subject: "your pay with overtime",
      examples: [
        { title: "$18 an hour, 46 hours in a week", values: { rate: 18, regular: 40, overtime: 6, multiplier: 1.5 } },
        { title: "$28 an hour, 8 hours of double time", values: { rate: 28, regular: 40, overtime: 8, multiplier: 2 } },
        { title: "$22.50 an hour, 12 overtime hours", values: { rate: 22.5, regular: 40, overtime: 12, multiplier: 1.5 } },
      ],
    },
    editorial: {
      intro: "Check your paycheck when you work extra hours. Enter your regular rate, your regular hours and your overtime hours, choose time and a half or double time, and see the overtime rate, the overtime pay and your total gross pay for the period.",
      faq: [
        { q: "When do I get overtime in the US?", a: "Under the federal Fair Labor Standards Act, non-exempt employees get at least 1.5 times their regular rate for hours over 40 in a workweek. Some states, such as California, also require overtime after 8 hours in a day." },
        { q: "What is double time?", a: "Twice your regular rate. It is not required by federal law, but some states, union contracts and employers pay it for very long days or holidays." },
        { q: "Are salaried workers paid overtime?", a: "Many are not. Salaried employees classed as exempt (for example, many managers and professionals above a salary threshold) do not get overtime; non-exempt salaried workers do." },
      ],
    },
    checks: [{ values: { rate: 20, regular: 40, overtime: 10, multiplier: 1.5 }, expect: { otRate: 30, otPay: 300, regularPay: 800, total: 1100 } }],
  },
  {
    slug: "credit-card-payoff-calculator",
    cluster: "finance",
    keyword: "credit card payoff calculator",
    volume: 90000,
    secondary: ["credit card interest calculator", "how long to pay off credit card"],
    params: {
      inputs: [
        { key: "balance", label: "Card balance", format: "currency", default: 5000, min: 1, step: 100 },
        { key: "apr", label: "APR", unit: "%", default: 22, min: 0, max: 40, step: 0.1 },
        { key: "payment", label: "Monthly payment", format: "currency", default: 200, min: 1, step: 10 },
      ],
      outputs: [
        // 0 months means the payment never covers the interest; the verdict says so.
        { key: "months", label: "Months to pay off", format: "integer", expr: `if(${COVERS}, if(apr > 0, ceil(${PAYOFF_N}), ceil(balance / payment)), 0)` },
        { key: "interest", label: "Total interest (about)", format: "currency", expr: `if(${COVERS}, if(apr > 0, payment * ${PAYOFF_N} - balance, 0), 0)`, decimals: 2 },
        { key: "firstInterest", label: "Interest in the first month", format: "currency", expr: "balance * apr / 1200", decimals: 2 },
      ],
      summary: "Paying {payment} a month on {balance} at {apr}% takes {months} months and about {interest} in interest",
      verdict: {
        of: "months",
        bands: [
          { below: 1, text: "0 months here means never: this payment does not cover the monthly interest, so the balance never goes down" },
          { below: 13, text: "paid off within a year" },
          { below: 37, text: "paid off within three years" },
          { text: "over three years: a bigger payment would save a lot of interest" },
        ],
      },
      formula: "Months = −ln(1 − APR/12 × balance ÷ payment) ÷ ln(1 + APR/12)",
    },
    formula: {
      subject: "how long it takes to pay off a credit card",
      examples: [
        { title: "$5,000 at 22% paying $300 a month", values: { balance: 5000, apr: 22, payment: 300 } },
        { title: "$3,000 at 18% paying $100 a month", values: { balance: 3000, apr: 18, payment: 100 } },
        { title: "$12,000 at 27% paying $400 a month", values: { balance: 12000, apr: 27, payment: 400 } },
      ],
    },
    editorial: {
      intro: "See how long your card balance will take to clear with a fixed monthly payment, and what it will cost in interest. Enter the balance, the APR on your statement and what you plan to pay each month. Try a slightly higher payment: it often cuts years off the debt.",
      faq: [
        { q: "Why does paying only a little more save so much?", a: "Card interest is charged on the remaining balance every month. Anything above the interest goes straight to the balance, so a bigger payment shrinks the base that interest is charged on. On $5,000 at 22%, moving from $200 to $300 a month cuts the payoff from 34 to 21 months." },
        { q: "What if I only make the minimum payment?", a: "Minimum payments fall as the balance falls, so paying only the minimum can take many years. This calculator assumes a fixed payment, which is the faster way to clear the debt." },
        { q: "Is the interest figure exact?", a: "It is a close estimate. Card issuers calculate interest on your daily balance and the final payment is usually smaller than the rest, so your real total can differ by a few dollars." },
      ],
    },
    checks: [
      { values: { balance: 5000, apr: 22, payment: 200 }, expect: { months: 34, interest: 1749.54, firstInterest: 91.67, verdict: "paid off within three years" } },
      { values: { balance: 5000, apr: 22, payment: 80 }, expect: { months: 0, verdict: "0 months here means never: this payment does not cover the monthly interest, so the balance never goes down" } },
      { values: { balance: 1200, apr: 0, payment: 100 }, expect: { months: 12, interest: 0 } },
    ],
  },
  {
    slug: "investment-calculator",
    cluster: "finance",
    keyword: "investment calculator",
    volume: 201000,
    secondary: ["investment growth calculator", "monthly investment calculator"],
    params: {
      inputs: [
        { key: "initial", label: "Starting amount", format: "currency", default: 10000, min: 0, step: 500 },
        { key: "monthly", label: "Monthly contribution", format: "currency", default: 500, min: 0, step: 50 },
        { key: "rate", label: "Expected annual return", unit: "%", default: 7, min: 0, max: 20, step: 0.1 },
        { key: "years", label: "Years", default: 20, min: 1, max: 60, step: 1 },
      ],
      outputs: [
        { key: "balance", label: "Final balance", format: "currency", expr: "if(rate > 0, initial * (1 + rate / 1200) ^ (years * 12) + monthly * ((1 + rate / 1200) ^ (years * 12) - 1) / (rate / 1200), initial + monthly * years * 12)", decimals: 2 },
        { key: "contributed", label: "Total you put in", format: "currency", expr: "initial + monthly * years * 12", decimals: 2 },
        { key: "growth", label: "Investment growth", format: "currency", expr: "balance - contributed", decimals: 2 },
      ],
      summary: "Investing {initial} plus {monthly} a month at {rate}% for {years} years grows to {balance}, of which {growth} is growth",
      formula: "FV = P(1 + r)ⁿ + C × ((1 + r)ⁿ − 1) ÷ r, with monthly r and n",
    },
    formula: {
      subject: "what your investments could grow to",
      examples: [
        { title: "$200 a month from zero at 8% for 30 years", values: { initial: 0, monthly: 200, rate: 8, years: 30 } },
        { title: "$50,000 lump sum, no contributions, 6% for 15 years", values: { initial: 50000, monthly: 0, rate: 6, years: 15 } },
        { title: "$5,000 plus $1,000 a month at 5% for 10 years", values: { initial: 5000, monthly: 1000, rate: 5, years: 10 } },
      ],
    },
    editorial: {
      intro: "Project how a lump sum and regular monthly investing could grow over time. Enter a starting amount, how much you add each month, an expected yearly return and the number of years. The investment calculator shows the final balance and splits it into what you put in and what the growth added.",
      faq: [
        { q: "What return should I assume?", a: "Use a cautious figure. Broad stock market funds have historically returned more than bonds or cash over long periods, but returns vary widely year to year and are never guaranteed. Running a few rates shows the range of outcomes." },
        { q: "Does this account for inflation?", a: "No. The result is in future dollars. To see it in today's money, subtract your expected inflation rate from the return, for example 7% − 3% = 4%." },
        { q: "Why does starting earlier matter so much?", a: "Growth compounds: returns earn their own returns. In the default example, $130,000 of contributions grows to over $300,000, and most of the growth comes in the later years." },
      ],
    },
    checks: [{ values: { initial: 10000, monthly: 500, rate: 7, years: 20 }, expect: { balance: 300850.72, contributed: 130000, growth: 170850.72 } }],
  },
];
