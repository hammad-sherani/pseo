import type { FormulaTool } from "./index";

export const FINANCE_FORMULAS: FormulaTool[] = [
  {
    slug: "compound-interest-calculator",
    cluster: "finance",
    keyword: "compound interest calculator",
    volume: 1000000,
    secondary: ["interest calculator", "savings growth calculator"],
    params: {
      inputs: [
        { key: "principal", label: "Starting amount", format: "currency", default: 10000, min: 0, max: 1000000, step: 100 },
        { key: "rate", label: "Annual interest rate", unit: "%", default: 5, min: 0, max: 30, step: 0.1 },
        { key: "years", label: "Years", default: 10, min: 1, max: 50, step: 1 },
        {
          key: "periods", label: "Compounding", default: 12,
          options: [{ value: 1, label: "Yearly" }, { value: 4, label: "Quarterly" }, { value: 12, label: "Monthly" }, { value: 365, label: "Daily" }],
        },
      ],
      outputs: [
        { key: "balance", label: "Final balance", format: "currency", expr: "principal * (1 + rate / 100 / periods) ^ (periods * years)", decimals: 2 },
        { key: "interest", label: "Interest earned", format: "currency", expr: "balance - principal", decimals: 2 },
        { key: "growth", label: "Total growth", unit: "%", expr: "if(principal > 0, interest / principal * 100, 0)", decimals: 1 },
      ],
      summary: "{principal} at {rate}% for {years} years grows to {balance}, earning {interest} in interest",
      formula: "Balance = P × (1 + r ÷ n)^(n × t), where r is the annual rate, n the compounding periods per year and t the years",
    },
    formula: {
      subject: "how much your savings grow with compound interest",
      examples: [
        { title: "$5,000 at 4% for 5 years, compounded monthly", values: { principal: 5000, rate: 4, years: 5, periods: 12 } },
        { title: "$25,000 at 7% for 20 years, compounded yearly", values: { principal: 25000, rate: 7, years: 20, periods: 1 } },
        { title: "$1,000 at 10% for 30 years, compounded daily", values: { principal: 1000, rate: 10, years: 30, periods: 365 } },
      ],
    },
    editorial: {
      intro: "See how a lump sum grows when interest earns interest. Enter a starting amount, the annual rate, how many years and how often interest is added, and get the final balance and the interest earned.",
      faq: [
        { q: "What is the difference between simple and compound interest?", a: "Simple interest is paid only on the original amount. Compound interest is added to the balance, so later interest is earned on earlier interest as well, and growth speeds up over time." },
        { q: "Does compounding more often make a big difference?", a: "Less than most people expect. At 5% for 10 years, monthly compounding beats yearly by about 1.8% of the starting amount; daily adds only a little more." },
        { q: "What is the rule of 72?", a: "Divide 72 by the annual rate to estimate how many years it takes to double your money. At 6%, that is about 12 years." },
      ],
    },
    checks: [
      { values: { principal: 10000, rate: 5, years: 10, periods: 1 }, expect: { balance: 16288.95, interest: 6288.95 } },
      { values: { principal: 10000, rate: 5, years: 10, periods: 12 }, expect: { balance: 16470.09 } },
    ],
  },
  {
    slug: "simple-interest-calculator",
    cluster: "finance",
    keyword: "simple interest calculator",
    volume: 200000,
    secondary: ["simple interest formula", "interest calculator without compounding"],
    params: {
      inputs: [
        { key: "principal", label: "Principal", format: "currency", default: 5000, min: 0, step: 100 },
        { key: "rate", label: "Annual interest rate", unit: "%", default: 4, min: 0, max: 50, step: 0.1 },
        { key: "years", label: "Years", default: 3, min: 0, max: 50, step: 0.5 },
      ],
      outputs: [
        { key: "interest", label: "Interest", format: "currency", expr: "principal * rate / 100 * years", decimals: 2 },
        { key: "total", label: "Total amount", format: "currency", expr: "principal + interest", decimals: 2 },
        { key: "perYear", label: "Interest per year", format: "currency", expr: "principal * rate / 100", decimals: 2 },
      ],
      summary: "{principal} at {rate}% simple interest for {years} years earns {interest}, for a total of {total}",
      formula: "Interest = principal × rate ÷ 100 × years",
    },
    formula: {
      subject: "simple interest on a loan or deposit",
      examples: [
        { title: "$10,000 at 6% for 2 years", values: { principal: 10000, rate: 6, years: 2 } },
        { title: "$2,500 at 3.5% for 18 months", values: { principal: 2500, rate: 3.5, years: 1.5 } },
        { title: "$50,000 at 8% for 5 years", values: { principal: 50000, rate: 8, years: 5 } },
      ],
    },
    editorial: {
      intro: "Work out interest that is charged or paid only on the original amount. Enter the principal, the annual rate and the time in years to get the interest, the total and the interest for each year.",
      faq: [
        { q: "Where is simple interest used?", a: "Some car loans and short-term personal loans, bond coupon payments, and deposits that pay interest out instead of adding it to the balance." },
        { q: "How is it different from compound interest?", a: "Simple interest is always worked out on the original principal, so it grows in a straight line. Compound interest is added to the balance and earns interest itself, so it grows faster." },
        { q: "How do I enter months?", a: "Divide the months by 12. Eighteen months is 1.5 years; 9 months is 0.75 years." },
      ],
    },
    checks: [{ values: { principal: 5000, rate: 4, years: 3 }, expect: { interest: 600, total: 5600, perYear: 200 } }],
  },
  {
    slug: "roi-calculator",
    cluster: "finance",
    keyword: "roi calculator",
    volume: 110000,
    secondary: ["return on investment calculator", "investment return calculator"],
    params: {
      inputs: [
        { key: "invested", label: "Amount invested", format: "currency", default: 1000, min: 0, step: 100 },
        { key: "returned", label: "Amount returned", format: "currency", default: 1500, min: 0, step: 100 },
        { key: "years", label: "Years held", default: 3, min: 0.1, max: 50, step: 0.5 },
      ],
      outputs: [
        { key: "roi", label: "Return on investment", unit: "%", expr: "(returned - invested) / invested * 100", decimals: 2 },
        { key: "gain", label: "Gain or loss", format: "currency", expr: "returned - invested", decimals: 2 },
        { key: "annual", label: "Annualized return", unit: "%", expr: "((returned / invested) ^ (1 / years) - 1) * 100", decimals: 2 },
      ],
      summary: "Turning {invested} into {returned} is a {roi}% return, or {annual}% a year over {years} years",
      formula: "ROI = (amount returned − amount invested) ÷ amount invested × 100; annualized = ((returned ÷ invested)^(1 ÷ years) − 1) × 100",
    },
    formula: {
      subject: "the return on an investment, in total and per year",
      examples: [
        { title: "$5,000 grown to $7,200 over 4 years", values: { invested: 5000, returned: 7200, years: 4 } },
        { title: "$20,000 sold for $18,500 after 2 years", values: { invested: 20000, returned: 18500, years: 2 } },
        { title: "$800 of ad spend bringing in $2,000 in a year", values: { invested: 800, returned: 2000, years: 1 } },
      ],
    },
    editorial: {
      intro: "Measure how well an investment paid off. Enter what you put in, what you got back and how long you held it to get the total return, the gain or loss and the annualized return that makes different time periods comparable.",
      faq: [
        { q: "Why does annualized return matter?", a: "A 50% return over 10 years is far weaker than 50% over 2 years. The annualized figure converts both to a yearly rate (about 4.1% versus 22.5%) so you can compare them." },
        { q: "Should I include fees and dividends?", a: "Yes. Subtract fees and taxes from the amount returned and add any dividends or interest you received, so the ROI reflects what you actually earned." },
      ],
    },
    checks: [{ values: { invested: 1000, returned: 1500, years: 3 }, expect: { roi: 50, gain: 500, annual: 14.47 } }],
  },
  {
    slug: "salary-to-hourly-calculator",
    cluster: "finance",
    keyword: "salary to hourly calculator",
    volume: 300000,
    secondary: ["annual salary to hourly", "salary calculator"],
    params: {
      inputs: [
        { key: "salary", label: "Annual salary", format: "currency", default: 60000, min: 0, step: 1000 },
        { key: "hours", label: "Hours per week", default: 40, min: 1, max: 100, step: 1 },
        { key: "weeks", label: "Paid weeks per year", default: 52, min: 1, max: 52, step: 1 },
      ],
      outputs: [
        { key: "hourly", label: "Hourly rate", format: "currency", expr: "salary / (hours * weeks)", decimals: 2 },
        { key: "weekly", label: "Weekly pay", format: "currency", expr: "salary / weeks", decimals: 2 },
        { key: "monthly", label: "Monthly pay", format: "currency", expr: "salary / 12", decimals: 2 },
      ],
      summary: "A {salary} salary at {hours} hours a week is {hourly} an hour",
      formula: "Hourly rate = annual salary ÷ (hours per week × paid weeks per year)",
    },
    formula: {
      subject: "the hourly rate behind an annual salary",
      examples: [
        { title: "$45,000 a year at 40 hours a week", values: { salary: 45000, hours: 40, weeks: 52 } },
        { title: "$85,000 a year at 45 hours a week", values: { salary: 85000, hours: 45, weeks: 52 } },
        { title: "$32,000 a year at 30 hours, 48 paid weeks", values: { salary: 32000, hours: 30, weeks: 48 } },
      ],
    },
    editorial: {
      intro: "Convert an annual salary into an hourly rate, plus weekly and monthly pay. Adjust the hours you work each week and the weeks you are paid for to compare a salaried offer with an hourly one.",
      faq: [
        { q: "How many work hours are in a year?", a: "A full-time year is usually counted as 2,080 hours: 40 hours a week for 52 weeks. Paid holidays and vacation are included because you are paid for them." },
        { q: "Is this before or after tax?", a: "Before tax. Take-home pay depends on federal, state and local taxes and deductions such as retirement contributions and health insurance." },
        { q: "What is a quick way to estimate it?", a: "Halve the annual salary and drop the thousands: $60,000 is about $30 an hour. The exact figure at 2,080 hours is $28.85." },
      ],
    },
    checks: [{ values: { salary: 60000, hours: 40, weeks: 52 }, expect: { hourly: 28.85, weekly: 1153.85, monthly: 5000 } }],
  },
  {
    slug: "house-affordability-calculator",
    cluster: "finance",
    keyword: "how much house can i afford",
    volume: 300000,
    secondary: ["house affordability calculator", "mortgage affordability calculator"],
    primaryOutput: "price",
    params: {
      inputs: [
        { key: "income", label: "Annual household income", format: "currency", default: 100000, min: 0, step: 1000 },
        { key: "debts", label: "Monthly debt payments", format: "currency", default: 500, min: 0, step: 50 },
        { key: "down", label: "Down payment", format: "currency", default: 40000, min: 0, step: 1000 },
        { key: "rate", label: "Mortgage rate", unit: "%", default: 6.5, min: 0, max: 15, step: 0.1 },
        { key: "years", label: "Loan term", default: 30, options: [{ value: 15, label: "15 years" }, { value: 20, label: "20 years" }, { value: 30, label: "30 years" }] },
      ],
      outputs: [
        { key: "payment", label: "Max monthly payment (principal + interest)", format: "currency", expr: "max(0, min(income / 12 * 0.28, income / 12 * 0.36 - debts))", decimals: 2 },
        { key: "loan", label: "Max loan amount", format: "currency", expr: "if(rate > 0, payment * (1 - (1 + rate / 1200) ^ (-years * 12)) / (rate / 1200), payment * years * 12)", decimals: 2 },
        { key: "price", label: "Home price you can afford", format: "currency", expr: "loan + down", decimals: 2 },
      ],
      summary: "With {income} a year and {debts} of monthly debts, you can afford about {price}: a {loan} loan at {payment} a month plus {down} down",
      formula: "Max payment = the lower of 28% of monthly income or 36% minus other debts; loan = payment × (1 − (1 + r)^−n) ÷ r; price = loan + down payment",
    },
    formula: {
      subject: "how much house you can afford on your income",
      examples: [
        { title: "$70,000 income, $300 debts, $20,000 down, 6.5%, 30 years", values: { income: 70000, debts: 300, down: 20000, rate: 6.5, years: 30 } },
        { title: "$150,000 income, $1,200 debts, $80,000 down, 6%, 30 years", values: { income: 150000, debts: 1200, down: 80000, rate: 6, years: 30 } },
        { title: "$120,000 income, no debts, $60,000 down, 5.75%, 15 years", values: { income: 120000, debts: 0, down: 60000, rate: 5.75, years: 15 } },
      ],
    },
    editorial: {
      intro: "Estimate the home price your income supports before you talk to a lender. Enter your household income, monthly debt payments, down payment, mortgage rate and term; the calculator applies the 28/36 rule lenders commonly use and works back to a maximum loan and home price.",
      faq: [
        { q: "What is the 28/36 rule?", a: "A common lending guideline: your housing payment should be no more than 28% of gross monthly income, and all debt payments including housing no more than 36%. The calculator uses whichever limit is lower." },
        { q: "Does this include property taxes and insurance?", a: "No. The payment covers principal and interest only. Taxes, homeowners insurance, PMI and HOA fees come out of the same budget, so the price you can comfortably afford is usually lower." },
        { q: "Will a lender approve this amount?", a: "Not necessarily. Lenders also look at your credit score, savings and job history, and some allow higher ratios. Treat this as a starting point and get a pre-approval for a firm number." },
      ],
    },
    checks: [
      { values: { income: 60000, debts: 0, down: 20000, rate: 0, years: 30 }, expect: { payment: 1400, loan: 504000, price: 524000 } },
      { values: { income: 60000, debts: 600, down: 0, rate: 0, years: 30 }, expect: { payment: 1200 } },
      // The loan is worked out from the payment as displayed (rounded to the cent).
      { values: { income: 100000, debts: 500, down: 40000, rate: 6.5, years: 30 }, expect: { payment: 2333.33, loan: 369158.05, price: 409158.05 } },
    ],
  },
  {
    slug: "savings-goal-calculator",
    cluster: "finance",
    keyword: "savings goal calculator",
    volume: 27100,
    secondary: ["how much to save each month", "savings plan calculator"],
    params: {
      inputs: [
        { key: "goal", label: "Savings goal", format: "currency", default: 10000, min: 0, step: 500 },
        { key: "months", label: "Months to save", default: 24, min: 1, max: 600, step: 1 },
        { key: "rate", label: "Annual interest rate", unit: "%", default: 4, min: 0, max: 20, step: 0.1 },
      ],
      outputs: [
        { key: "monthly", label: "Save each month", format: "currency", expr: "if(rate > 0, goal * (rate / 1200) / ((1 + rate / 1200) ^ months - 1), goal / months)", decimals: 2 },
        { key: "deposited", label: "Total you deposit", format: "currency", expr: "monthly * months", decimals: 2 },
        { key: "interest", label: "Interest earned", format: "currency", expr: "goal - deposited", decimals: 2 },
      ],
      summary: "To reach {goal} in {months} months at {rate}%, save {monthly} a month; interest adds {interest}",
      formula: "Monthly saving = goal × r ÷ ((1 + r)^months − 1), where r is the annual rate ÷ 12 (deposits at the end of each month)",
    },
    formula: {
      subject: "how much to save each month to reach a goal",
      examples: [
        { title: "A $5,000 emergency fund in 12 months at 4.5%", values: { goal: 5000, months: 12, rate: 4.5 } },
        { title: "A $30,000 house deposit in 36 months at 4%", values: { goal: 30000, months: 36, rate: 4 } },
        { title: "A $3,000 holiday in 10 months at 0%", values: { goal: 3000, months: 10, rate: 0 } },
      ],
    },
    editorial: {
      intro: "Plan the monthly amount you need to put aside for a goal: an emergency fund, a house deposit, a car or a trip. Enter the target, the number of months and the interest rate your savings account pays to see the monthly deposit and how much interest helps.",
      faq: [
        { q: "Which interest rate should I use?", a: "The annual rate (APY) on your savings account. If the rate may change, try a lower figure so you are not caught short." },
        { q: "When are deposits assumed to be made?", a: "At the end of each month, with interest compounded monthly. Saving at the start of the month earns slightly more." },
        { q: "What if I already have some savings?", a: "Subtract them from the goal first, or let them grow alongside; this calculator plans only the new monthly deposits." },
      ],
    },
    checks: [
      { values: { goal: 10000, months: 24, rate: 4 }, expect: { monthly: 400.92, deposited: 9622.08 } },
      { values: { goal: 12000, months: 24, rate: 0 }, expect: { monthly: 500, interest: 0 } },
    ],
  },
];
