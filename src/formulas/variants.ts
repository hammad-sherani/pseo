// Keyword pages built on an existing formula tool: same formula, but their own
// starting values, headline, copy and known-answer check. Each one targets a
// search a general page answers poorly ("20 percent off calculator", "marathon
// pace calculator"). Keep the copy specific to that search, or the quality gate
// marks the page as a near-duplicate of its parent.
import type { FormulaTool } from "./index";
import { FINANCE_FORMULAS } from "./finance";
import { HEALTH_FORMULAS } from "./health";
import { MATH_FORMULAS } from "./math";
import { MONEY_FORMULAS } from "./money";
import { FITNESS_FORMULAS, PROJECT_FORMULAS } from "./projects";

interface Variant extends Omit<FormulaTool, "params" | "cluster" | "formula" | "editorial"> {
  /** Slug of the tool this page is built on. */
  of: string;
  /** New starting values for the parent's inputs. */
  set: Record<string, number>;
  subject: string;
  examples: FormulaTool["formula"]["examples"];
  intro: string;
  howTo?: string[];
  faq: { q: string; a: string }[];
}

const BASES = [...MATH_FORMULAS, ...PROJECT_FORMULAS, ...HEALTH_FORMULAS, ...FITNESS_FORMULAS, ...FINANCE_FORMULAS, ...MONEY_FORMULAS];

function build(v: Variant): FormulaTool {
  const base = BASES.find((b) => b.slug === v.of);
  if (!base) throw new Error(`Variant ${v.slug}: no tool "${v.of}"`);
  for (const k of Object.keys(v.set)) {
    if (!base.params.inputs.some((i) => i.key === k)) throw new Error(`Variant ${v.slug}: "${v.of}" has no input "${k}"`);
  }
  return {
    slug: v.slug,
    cluster: base.cluster,
    keyword: v.keyword,
    h1: v.h1,
    volume: v.volume,
    secondary: v.secondary,
    primaryOutput: v.primaryOutput ?? base.primaryOutput,
    params: { ...base.params, inputs: base.params.inputs.map((i) => (i.key in v.set ? { ...i, default: v.set[i.key] } : i)) },
    formula: { subject: v.subject, examples: v.examples },
    editorial: { intro: v.intro, howTo: v.howTo, faq: v.faq },
    checks: v.checks,
  };
}

const percentOff = (pct: number, price: number, volume: number, faq: Variant["faq"], prices: [number, number, number]): Variant => ({
  of: "discount-calculator",
  slug: `${pct}-percent-off-calculator`,
  keyword: `${pct} percent off calculator`,
  volume,
  secondary: [`${pct}% off calculator`, `${pct} off sale price`],
  set: { price, discount: pct },
  subject: `the sale price after ${pct}% off`,
  examples: prices.map((p) => ({ title: `${pct}% off a $${p} item`, values: { price: p, discount: pct } })),
  intro: `Taking ${pct}% off means you pay ${100 - pct}% of the tag price. Type the original price and this ${pct} percent off calculator shows the sale price and exactly how much you save, so you can check a markdown at the till or compare it with another deal.`,
  howTo: [
    "Enter the original price from the tag, before any discount.",
    `Leave the discount at ${pct}%, or change it if the store stacks another offer.`,
    "Read the sale price, with the amount you save shown beside it.",
  ],
  faq,
  checks: [{ values: { price, discount: pct }, expect: { final: price * (1 - pct / 100), savings: price * pct / 100 } }],
});

const tipAt = (pct: number, bill: number, people: number, volume: number, faq: Variant["faq"], expect: Record<string, number>): Variant => ({
  of: "tip-calculator",
  slug: `${pct}-percent-tip-calculator`,
  keyword: `${pct} percent tip calculator`,
  volume,
  secondary: [`${pct}% tip calculator`, `${pct} percent tip on a bill`],
  set: { bill, tipPercent: pct, people },
  subject: `a ${pct}% tip and the total to pay`,
  examples: [
    { title: `${pct}% on a $38 bill`, values: { bill: 38, tipPercent: pct, people: 1 } },
    { title: `${pct}% on $126.40 split three ways`, values: { bill: 126.4, tipPercent: pct, people: 3 } },
    { title: `${pct}% on a $210 group dinner for six`, values: { bill: 210, tipPercent: pct, people: 6 } },
  ],
  intro: `Work out a ${pct}% tip without doing the maths at the table. Enter the bill and the number of people, and this ${pct} percent tip calculator shows the tip, the total with tip and what each person owes.`,
  faq,
  checks: [{ values: { bill, tipPercent: pct, people }, expect }],
});

// State pages share a formula, so every one needs its own intro, examples and FAQs:
// a shared template made them near-duplicates of each other (similarity over 0.5).
const stateTax = (state: string, rate: number, price: number, volume: number, page: Pick<Variant, "intro" | "faq"> & { examples: [string, number, number][] }, expect: Record<string, number>): Variant => {
  const slugState = state.toLowerCase().replace(/ /g, "-");
  return {
    of: "sales-tax-calculator",
    slug: `${slugState}-sales-tax-calculator`,
    keyword: `${state.toLowerCase()} sales tax calculator`,
    volume,
    secondary: [`${state.toLowerCase()} sales tax rate`, `sales tax in ${state.toLowerCase()}`],
    set: { price, rate },
    subject: `${state} sales tax on a purchase`,
    examples: page.examples.map(([title, p, r]) => ({ title, values: { price: p, rate: r } })),
    intro: page.intro,
    faq: page.faq,
    checks: [{ values: { price, rate }, expect }],
  };
};

// Each salary page answers its own follow-up questions; with shared copy they score as near-duplicates.
const salaryPage = (salary: number, volume: number, page: Pick<Variant, "intro" | "faq"> & { examples: [string, number, number][] }, expect: Record<string, number>): Variant => {
  const k = salary / 1000;
  return {
    of: "salary-to-hourly-calculator",
    slug: `${salary}-a-year-is-how-much-an-hour`,
    keyword: `${salary} a year is how much an hour`,
    h1: `$${salary.toLocaleString("en-US")} a Year Is How Much an Hour?`,
    volume,
    secondary: [`${k}k a year hourly`, `${k}k salary per hour`],
    set: { salary, hours: 40, weeks: 52 },
    subject: `what $${salary.toLocaleString("en-US")} a year works out to per hour`,
    examples: page.examples.map(([title, hours, weeks]) => ({ title, values: { salary, hours, weeks } })),
    intro: page.intro,
    faq: page.faq,
    checks: [{ values: { salary, hours: 40, weeks: 52 }, expect }],
  };
};

const affordOn = (income: number, debts: number, down: number, volume: number, extra: Variant["faq"][number], expect: Record<string, number>): Variant => {
  const k = income / 1000;
  return {
    of: "house-affordability-calculator",
    slug: `how-much-house-can-i-afford-on-${k}k`,
    keyword: `how much house can i afford on ${k}k`,
    h1: `How Much House Can I Afford on $${k}k?`,
    volume,
    secondary: [`how much house can i afford with ${k}k salary`, `${k}k salary mortgage`],
    set: { income, debts, down },
    subject: `the home price a $${income.toLocaleString("en-US")} income can support`,
    examples: [
      { title: `$${k}k income, no other debts`, values: { income, debts: 0, down } },
      { title: `$${k}k income with a $${debts * 2} car payment`, values: { income, debts: debts * 2, down } },
      { title: `$${k}k income on a 15-year loan`, values: { income, debts, down, years: 15 } },
    ],
    intro: `On a $${k}k household income, lenders that follow the 28/36 rule cap your housing payment at 28% of gross monthly income, and all debts at 36%. This calculator applies both limits, turns the payment into a loan amount at today's rate, and adds your down payment to show the price you can afford.`,
    faq: [
      { q: `What mortgage payment can I afford on $${k}k?`, a: `Under the 28% rule, a $${k}k income supports a principal and interest payment of up to $${(income / 12 * 0.28).toLocaleString("en-US")} a month, as long as your other debts do not push the total over 36% of income.` },
      extra,
      { q: "Does this include property tax and insurance?", a: "No. The payment covers principal and interest only. Lenders count property tax, homeowners insurance and any HOA fee inside the 28% limit too, so leave room for them when you shop." },
    ],
    checks: [{ values: { income, debts, down, rate: 6.5, years: 30 }, expect }],
  };
};

const raceFaq = (race: string): Variant["faq"][number] => ({
  q: `Should I run the whole ${race} at one pace?`,
  a: "Most coaches recommend an even pace, or a slightly faster second half. Starting too fast is the most common reason runners miss a goal time, so use the pace here as a ceiling for the opening kilometres.",
});

const VARIANTS: Variant[] = [
  // ---------- Math ----------
  {
    of: "percentage-change-calculator",
    slug: "percentage-increase-calculator",
    keyword: "percentage increase calculator",
    volume: 135000,
    secondary: ["percent increase calculator", "how to calculate percentage increase"],
    set: { old: 50, new: 65 },
    subject: "the percentage increase between two numbers",
    examples: [
      { title: "Rent going from $1,400 to $1,512", values: { old: 1400, new: 1512 } },
      { title: "A salary rising from $52,000 to $55,640", values: { old: 52000, new: 55640 } },
      { title: "Website visits growing from 8,000 to 11,000", values: { old: 8000, new: 11000 } },
    ],
    intro: "Find out how much something went up in percentage terms: a pay rise, a rent hike, a price change or growth in sales. Enter the starting value and the new value, and this percentage increase calculator shows the rise as a percentage and in plain units.",
    howTo: [
      "Enter the starting value: last year's figure or the old price.",
      "Enter the new, higher value.",
      "Read the percentage increase. The difference shows the rise in the original units.",
    ],
    faq: [
      { q: "How do you calculate a percentage increase?", a: "Subtract the old value from the new one, divide by the old value and multiply by 100. A rise from 50 to 65 is 15 ÷ 50 × 100 = 30%." },
      { q: "Can a percentage increase be more than 100%?", a: "Yes. Anything that more than doubles has risen by over 100%: going from 20 to 50 is a 150% increase." },
      { q: "Why is a 20% rise followed by a 20% fall not zero?", a: "The fall is taken from the bigger number. 100 rises 20% to 120, and 20% of 120 is 24, so you end at 96, not 100." },
    ],
    checks: [{ values: { old: 50, new: 65 }, expect: { change: 30, difference: 15 } }],
  },
  {
    of: "percentage-change-calculator",
    slug: "percentage-decrease-calculator",
    keyword: "percentage decrease calculator",
    volume: 60000,
    secondary: ["percent decrease calculator", "how to calculate percentage decrease"],
    set: { old: 120, new: 90 },
    subject: "the percentage decrease between two numbers",
    examples: [
      { title: "A price cut from $249 to $199", values: { old: 249, new: 199 } },
      { title: "Weight going from 210 lb to 189 lb", values: { old: 210, new: 189 } },
      { title: "Monthly bill dropping from $85 to $68", values: { old: 85, new: 68 } },
    ],
    intro: "Measure how far a number has fallen as a percentage: a price drop, weight lost, a smaller bill or a fall in traffic. Enter the original and the new value, and this percentage decrease calculator shows the drop. A decrease shows as a negative change.",
    howTo: [
      "Enter the original, higher value.",
      "Enter the new, lower value.",
      "Read the change: a minus sign means a decrease, and the difference shows how much was lost.",
    ],
    faq: [
      { q: "How do you calculate a percentage decrease?", a: "Subtract the new value from the old one, divide by the old value and multiply by 100. Falling from 120 to 90 is 30 ÷ 120 × 100 = 25%." },
      { q: "Can something decrease by more than 100%?", a: "Not for a quantity that cannot go below zero. Dropping to zero is a 100% decrease. A change past that only happens with values such as profit, which can turn negative." },
      { q: "Is a percentage decrease the same as a discount?", a: "It is the same calculation. A discount works forward from a known percentage. A percentage decrease works backward from two values you already have." },
    ],
    checks: [{ values: { old: 120, new: 90 }, expect: { change: -25, difference: -30 } }],
  },
  {
    of: "what-percent-calculator",
    slug: "fraction-to-percent-calculator",
    keyword: "fraction to percent calculator",
    volume: 33000,
    secondary: ["convert fraction to percentage", "fraction as a percent"],
    set: { part: 3, whole: 8 },
    subject: "any fraction as a percentage",
    examples: [
      { title: "5/8 as a percent", values: { part: 5, whole: 8 } },
      { title: "2/3 as a percent", values: { part: 2, whole: 3 } },
      { title: "7/4 as a percent", values: { part: 7, whole: 4 } },
    ],
    intro: "Turn a fraction into a percentage. Put the top number (the numerator) in the part box and the bottom number (the denominator) in the whole box. The calculator divides them and multiplies by 100, so 3/8 becomes 37.5%.",
    howTo: [
      "Enter the numerator, the top of the fraction, as the part.",
      "Enter the denominator, the bottom of the fraction, as the whole.",
      "Read the percentage, rounded to two decimal places.",
    ],
    faq: [
      { q: "How do you convert a fraction to a percent?", a: "Divide the numerator by the denominator, then multiply by 100. For 3/8: 3 ÷ 8 = 0.375, and 0.375 × 100 = 37.5%." },
      { q: "What about mixed numbers like 1 1/2?", a: "Turn them into an improper fraction first: 1 1/2 is 3/2. Enter 3 as the part and 2 as the whole to get 150%." },
      { q: "Why does 2/3 not come out exact?", a: "Two thirds is a repeating decimal (0.666…), so the percentage repeats as well. The calculator rounds it to 66.67%." },
    ],
    checks: [{ values: { part: 3, whole: 8 }, expect: { percent: 37.5 } }],
  },
  percentOff(20, 60, 165000, [
    { q: "How do I work out 20% off in my head?", a: "Find 10% by moving the decimal point one place left, then double it. For a $60 item, 10% is $6, so 20% is $12 and you pay $48." },
    { q: "Is 20% off then another 20% off the same as 40% off?", a: "No. The second discount comes off the already reduced price, so two 20% discounts equal 36% off, not 40%." },
    { q: "Is sales tax charged before or after the discount?", a: "In most US states tax is charged on the discounted price, so you also save the tax on the amount taken off." },
  ], [25, 149.99, 399]),
  percentOff(30, 90, 110000, [
    { q: "How do I calculate 30% off quickly?", a: "Find 10% by moving the decimal point one place left and multiply by three. On $90, 10% is $9, so 30% off saves $27 and you pay $63." },
    { q: "Is 30% off better than buy two, get one free?", a: "Buy two, get one free is 33.3% off each item, so it beats 30% off, but only if you actually want three." },
    { q: "Does 30% off stack with a coupon?", a: "If the store allows stacking, the coupon usually comes off the reduced price. Enter the sale price as the new original price and add the coupon's percentage to see the final cost." },
  ], [40, 129, 275]),
  percentOff(50, 45, 90000, [
    { q: "Is 50% off the same as half price?", a: "Yes. Fifty percent off means you pay half of the original price, so the saving and the sale price are the same amount." },
    { q: "Is 50% off plus 50% off free?", a: "No. The second 50% comes off the already halved price, leaving a quarter of the original. Two 50% discounts make 75% off." },
    { q: "Is buy one, get one free the same as 50% off?", a: "Only if you buy two of the same price. Each item then costs half, but if you only need one, you are paying full price." },
  ], [18, 79.99, 320]),
  tipAt(15, 52, 1, 40000, [
    { q: "Is 15% a good tip?", a: "In the US, 15% is the long-standing minimum for good sit-down service, and many people now tip 18–20%. For counter service or takeout, smaller tips are common." },
    { q: "How do I work out 15% in my head?", a: "Take 10% by moving the decimal point one place left, then add half of that again. On a $52 bill, 10% is $5.20, half of that is $2.60, so the tip is $7.80." },
    { q: "Should I tip on the total before or after tax?", a: "Etiquette guides suggest tipping on the pre-tax amount. Enter the subtotal rather than the final total if you want to follow that rule." },
  ], { tip: 7.8, total: 59.8, perPerson: 59.8 }),
  tipAt(20, 85, 2, 45000, [
    { q: "Is 20% a standard tip?", a: "Yes. In US restaurants, 20% is now widely seen as the standard for good service, with 15% as the lower end and more for excellent service." },
    { q: "What is the quick way to work out a 20% tip?", a: "Move the decimal point one place left to get 10%, then double it. On an $85 bill, 10% is $8.50, so a 20% tip is $17." },
    { q: "How do we split a 20% tip between friends?", a: "Enter the number of people and the calculator divides the total with tip evenly. If someone ordered much more, it is fairer to tip on each person's share." },
  ], { tip: 17, total: 102, perPerson: 51 }),
  stateTax("California", 7.25, 100, 90000, {
    intro: "California has the highest statewide base sales tax in the country at 7.25%, and voter-approved district taxes push the rate higher in many cities and counties. Enter a price and the rate for your area to see the tax and the total at the register.",
    examples: [["$100 at the 7.25% base rate", 100, 7.25], ["$899 phone at a 9.5% combined rate", 899, 9.5], ["$45 restaurant bill at 8.75%", 45, 8.75]],
    faq: [
      { q: "What is the sales tax rate in California?", a: "The statewide base rate is 7.25%, the highest of any state. Local district taxes are added on top in many places." },
      { q: "Why is my California receipt above 7.25%?", a: "Many cities and counties add voter-approved district taxes to the 7.25% statewide rate. Combined rates above 10% are found in some cities." },
      { q: "Is food taxed in California?", a: "Groceries bought to prepare at home are generally exempt. Hot prepared food and restaurant meals are taxed." },
    ],
  }, { tax: 7.25, total: 107.25 }),
  stateTax("Texas", 6.25, 100, 74000, {
    intro: "Texas sales tax starts at 6.25% statewide. Cities, counties, transit authorities and special districts can add up to 2% more, so no purchase in Texas is taxed above 8.25%, and most large cities charge exactly that cap.",
    examples: [["$250 at the 8.25% maximum", 250, 8.25], ["$1,500 appliance at 8.25%", 1500, 8.25], ["$60 at the 6.25% state rate", 60, 6.25]],
    faq: [
      { q: "What is the highest sales tax rate in Texas?", a: "Local taxes in Texas are capped at 2%, so the most you can pay anywhere in the state is 8.25%: the 6.25% state rate plus 2% local." },
      { q: "Does Texas have a sales tax holiday?", a: "Yes. Every August a back-to-school holiday exempts most clothing, footwear and school supplies under $100 per item, and other holidays cover qualifying energy-efficient and emergency-preparation items." },
      { q: "Are groceries taxed in Texas?", a: "Most unprepared food is exempt. Prepared food, soft drinks and candy are taxed." },
    ],
  }, { tax: 6.25, total: 106.25 }),
  stateTax("New York", 4, 250, 60000, {
    intro: "New York's state sales tax is only 4%, but counties and cities add their own, so combined rates across the state are mostly between 7% and 8.875%. Enter a price and your local rate to see the tax and the total.",
    examples: [["$250 at the 4% state rate", 250, 4], ["$250 in New York City at 8.875%", 250, 8.875], ["$80 at an 8% county rate", 80, 8]],
    faq: [
      { q: "What is the sales tax in New York City?", a: "New York City's combined rate is 8.875%: the 4% state rate, 4.5% city tax and a 0.375% transportation district surcharge. Enter 8.875 as the rate to price a purchase there." },
      { q: "Is clothing taxed in New York?", a: "Clothing and footwear under $110 per item are exempt from the 4% state tax. Some counties still charge their local tax on them, while New York City does not." },
      { q: "What do most New York counties charge?", a: "Many counties add 4% to the state rate, for a combined 8%, though a few charge less." },
    ],
  }, { tax: 10, total: 260 }),
  stateTax("Florida", 6, 80, 40000, {
    intro: "Florida's sales tax is 6% statewide, and most counties add a discretionary surtax, so what you pay depends on where you shop. Florida has no state income tax, which makes sales tax one of its main sources of revenue.",
    examples: [["$80 at the 6% state rate", 80, 6], ["$2,000 furniture at 7%", 2000, 7], ["$35 at 7.5%", 35, 7.5]],
    faq: [
      { q: "Does Florida charge sales tax on groceries?", a: "Most unprepared food sold at a grocery store is exempt in Florida, as are prescription medicines. Prepared meals, alcohol and soft drinks are taxed." },
      { q: "Does the county surtax apply to big purchases?", a: "Only partly. Florida's discretionary surtax applies to the first $5,000 of the price of a single item; the 6% state tax applies to the full price." },
      { q: "Are hotel stays taxed in Florida?", a: "Yes. Short-term rentals and hotel rooms pay sales tax, and most counties add a separate tourist development tax." },
    ],
  }, { tax: 4.8, total: 84.8 }),
  {
    of: "area-of-a-circle-calculator",
    slug: "circumference-calculator",
    keyword: "circumference calculator",
    volume: 60000,
    secondary: ["circumference of a circle calculator", "how to find circumference"],
    primaryOutput: "circumference",
    set: { radius: 7 },
    subject: "the circumference of a circle",
    examples: [
      { title: "A 12-inch pizza (radius 6)", values: { radius: 6 } },
      { title: "A bike wheel with a 13.5-inch radius", values: { radius: 13.5 } },
      { title: "A round table with a 0.75 m radius", values: { radius: 0.75 } },
    ],
    intro: "Find the distance around a circle from its radius. This circumference calculator multiplies the radius by 2π, and shows the diameter and area as well. Measuring across instead? Halve the diameter to get the radius and enter that.",
    howTo: [
      "Measure from the centre of the circle to its edge to get the radius. If you measured the full width, divide it by two.",
      "Enter the radius in any unit: inches, centimetres or metres.",
      "Read the circumference in the same unit. The area comes out in that unit squared.",
    ],
    faq: [
      { q: "What is the formula for circumference?", a: "C = 2πr, or C = πd if you have the diameter. A circle with a radius of 7 has a circumference of 2 × π × 7, about 43.98." },
      { q: "How do I find the radius from the circumference?", a: "Divide the circumference by 2π, which is about 6.2832. A circumference of 31.4 gives a radius of roughly 5." },
      { q: "Why is π used?", a: "π is the ratio of any circle's circumference to its diameter. It is the same for every circle, about 3.14159, which is why one formula works for all sizes." },
    ],
    checks: [{ values: { radius: 7 }, expect: { circumference: 43.9823, area: 153.938, diameter: 14 } }],
  },
  {
    of: "pythagorean-theorem-calculator",
    slug: "hypotenuse-calculator",
    keyword: "hypotenuse calculator",
    volume: 40000,
    secondary: ["find the hypotenuse", "longest side of a right triangle"],
    set: { a: 5, b: 12 },
    subject: "the hypotenuse of a right triangle",
    examples: [
      { title: "A ladder 4 ft from a wall reaching 15 ft up", values: { a: 4, b: 15 } },
      { title: "A TV screen 48 in wide and 27 in tall", values: { a: 48, b: 27 } },
      { title: "Legs of 8 and 15", values: { a: 8, b: 15 } },
    ],
    intro: "The hypotenuse is the longest side of a right triangle, opposite the right angle. Enter the two shorter sides (the legs) and this hypotenuse calculator finds it with the Pythagorean theorem. It also gives the triangle's area and perimeter.",
    howTo: [
      "Enter the length of one leg, a side that touches the right angle.",
      "Enter the other leg in the same unit.",
      "Read the hypotenuse, with the area and perimeter beside it.",
    ],
    faq: [
      { q: "How do you find the hypotenuse?", a: "Square both legs, add them, then take the square root: c = √(a² + b²). For legs of 5 and 12, that is √(25 + 144) = √169 = 13." },
      { q: "Does this work for any triangle?", a: "No, only for right triangles, where one angle is exactly 90°. Other triangles need the law of cosines." },
      { q: "How do I check a corner is square?", a: "Builders use the 3-4-5 rule: measure 3 units along one side and 4 along the other. If the diagonal between the marks is 5, the corner is a right angle." },
    ],
    checks: [{ values: { a: 5, b: 12 }, expect: { c: 13, area: 30, perimeter: 30 } }],
  },
  {
    of: "fuel-cost-calculator",
    slug: "road-trip-gas-calculator",
    keyword: "road trip gas calculator",
    volume: 27000,
    secondary: ["road trip cost calculator", "gas money calculator"],
    set: { distance: 1200, mpg: 25, price: 3.4 },
    subject: "the gas cost of a road trip",
    examples: [
      { title: "Weekend trip: 400 miles in a hybrid at 48 mpg", values: { distance: 400, mpg: 48, price: 3.4 } },
      { title: "Cross-country: 2,800 miles in an SUV at 21 mpg", values: { distance: 2800, mpg: 21, price: 3.4 } },
      { title: "1,200 miles with gas at $4.60", values: { distance: 1200, mpg: 25, price: 4.6 } },
    ],
    intro: "Budget the fuel for a road trip before you leave. Enter the round-trip distance, your car's highway mpg and the gas price along the route. The road trip gas calculator shows the gallons you will burn, the total cost and the cost per mile, which makes it easy to split gas money between passengers.",
    howTo: [
      "Enter the full trip distance in miles. For a return trip, double the one-way distance.",
      "Enter your car's highway mpg. Use a lower figure if you will be loaded up, towing or driving fast.",
      "Enter the average gas price per gallon you expect along the route.",
      "Read the trip's fuel cost, then divide it by the number of travellers to share it.",
    ],
    faq: [
      { q: "How do I split gas money on a road trip?", a: "Divide the total fuel cost by the number of people sharing the ride. Some groups also add a little per mile for wear and tear on the driver's car." },
      { q: "Which mpg should I use?", a: "Use the highway rating, since most road-trip miles are on highways. Roof boxes, heavy loads and speeds over 65 mph all cut real mileage, so knock a few mpg off for a safer budget." },
      { q: "How can I spend less on gas?", a: "Keep a steady speed, keep the tyres at the recommended pressure and pack light. It also pays to fill up away from highway exits, where prices are usually higher." },
    ],
    checks: [{ values: { distance: 1200, mpg: 25, price: 3.4 }, expect: { gallons: 48, cost: 163.2, perMile: 0.136 } }],
  },
  {
    of: "electricity-cost-calculator",
    slug: "space-heater-cost-calculator",
    keyword: "space heater cost calculator",
    volume: 22000,
    secondary: ["how much does a space heater cost to run", "space heater electricity cost"],
    set: { watts: 1500, hours: 8, rate: 0.17 },
    subject: "what a space heater costs to run",
    examples: [
      { title: "750 W low setting, 8 hours a day", values: { watts: 750, hours: 8, rate: 0.17 } },
      { title: "1500 W heater, 4 evening hours", values: { watts: 1500, hours: 4, rate: 0.17 } },
      { title: "1500 W heater at 30 cents per kWh", values: { watts: 1500, hours: 8, rate: 0.3 } },
    ],
    intro: "Most plug-in space heaters draw 1,500 watts on their high setting. Enter your heater's wattage, how many hours a day it runs and your electricity price, and see the cost per day, per month and per year. That makes it easy to compare against turning up the central heating.",
    howTo: [
      "Find the wattage on the heater's label. 1,500 W is the usual maximum for a plug-in model.",
      "Enter the hours it runs each day. A heater with a thermostat cycles off, so its real running time is often lower.",
      "Enter your price per kWh from your electricity bill.",
      "Read the daily, monthly and yearly cost.",
    ],
    faq: [
      { q: "How much does a 1500 W space heater cost per hour?", a: "It uses 1.5 kWh each hour on full power. At 17 cents per kWh, that is about 26 cents an hour." },
      { q: "Is a space heater cheaper than central heating?", a: "It can be, if you heat one room and turn the main thermostat down. Heating a whole house with several space heaters usually costs more than a gas furnace." },
      { q: "Do oil-filled or ceramic heaters use less power?", a: "No. A 1,500 W heater of any type turns the same electricity into the same heat. Oil-filled models just hold and release it more slowly." },
    ],
    checks: [{ values: { watts: 1500, hours: 8, rate: 0.17 }, expect: { kwh: 12, daily: 2.04, monthly: 61.2, yearly: 744.6 } }],
  },
  {
    of: "electricity-cost-calculator",
    slug: "air-conditioner-cost-calculator",
    keyword: "air conditioner cost calculator",
    volume: 18000,
    secondary: ["ac running cost calculator", "how much does ac cost per month"],
    set: { watts: 3500, hours: 6, rate: 0.17 },
    subject: "what air conditioning costs to run",
    examples: [
      { title: "Window unit (900 W), 8 hours a day", values: { watts: 900, hours: 8, rate: 0.17 } },
      { title: "Central AC (3500 W), a 12-hour heatwave day", values: { watts: 3500, hours: 12, rate: 0.17 } },
      { title: "Portable AC (1200 W), 6 hours a day", values: { watts: 1200, hours: 6, rate: 0.17 } },
    ],
    intro: "Estimate your cooling bill. A typical 3-ton central air conditioner draws around 3,500 watts while the compressor runs, and window units use far less. Enter your unit's wattage, how many hours the compressor runs and your price per kWh, and see the daily, monthly and yearly cost.",
    howTo: [
      "Enter the unit's power draw in watts from its label or manual. For central air, use the condenser's rating.",
      "Enter the hours the compressor actually runs a day. On mild days that is far less than the hours the system is switched on.",
      "Enter your electricity price per kWh.",
      "Read the cost per day, month and year.",
    ],
    faq: [
      { q: "How much does it cost to run central AC per hour?", a: "A 3,500 W system uses 3.5 kWh an hour while running. At 17 cents per kWh, that is about 60 cents an hour of compressor time." },
      { q: "How can I lower my air conditioning bill?", a: "Raise the thermostat a few degrees, use ceiling fans, close blinds on sunny windows and change the filter regularly. Each degree warmer cuts running time." },
      { q: "Is a window unit cheaper than central air?", a: "For cooling one or two rooms, yes. A window unit uses a fraction of the power. For a whole house, central air is usually more efficient than several window units." },
    ],
    checks: [{ values: { watts: 3500, hours: 6, rate: 0.17 }, expect: { kwh: 21, daily: 3.57, monthly: 107.1, yearly: 1303.05 } }],
  },
  {
    of: "square-footage-calculator",
    slug: "flooring-cost-calculator",
    keyword: "flooring cost calculator",
    volume: 33000,
    secondary: ["flooring calculator", "how much flooring do i need"],
    set: { length: 14, width: 12, price: 3.25 },
    subject: "how much flooring a room needs and what it costs",
    examples: [
      { title: "Bedroom 11 × 12 ft, laminate at $2.50/sq ft", values: { length: 11, width: 12, price: 2.5 } },
      { title: "Living room 20 × 16 ft, hardwood at $8/sq ft", values: { length: 20, width: 16, price: 8 } },
      { title: "Kitchen 10 × 9 ft, tile at $5.75/sq ft", values: { length: 10, width: 9, price: 5.75 } },
    ],
    intro: "Price new floors before you shop. Measure the room's length and width, enter the cost per square foot of the flooring you like, and see the area and the material cost. Buy about 10% extra to cover cuts and waste, or 15% for tile laid on a diagonal.",
    howTo: [
      "Measure the longest length and width of the room in feet.",
      "Split an L-shaped room into rectangles and add their areas together.",
      "Enter the price per square foot of the flooring.",
      "Read the area and the cost, then add 10% for waste when you order.",
    ],
    faq: [
      { q: "How much extra flooring should I buy?", a: "Order about 10% more than the area for laminate, vinyl or hardwood laid straight, and 15% for tile or diagonal patterns. The spare boxes also cover future repairs." },
      { q: "Does the price include installation?", a: "Only if you enter an installed price. Most stores quote material per square foot, and professional installation is usually charged separately per square foot." },
      { q: "How do I measure a room with a closet?", a: "Measure the main room and the closet as separate rectangles, work out each area and add them together." },
    ],
    checks: [{ values: { length: 14, width: 12, price: 3.25 }, expect: { sqft: 168, sqm: 15.61, sqyd: 18.67, cost: 546 } }],
  },
  {
    of: "unit-price-calculator",
    slug: "price-per-ounce-calculator",
    keyword: "price per ounce calculator",
    volume: 12000,
    secondary: ["cost per ounce calculator", "which size is cheaper"],
    set: { priceA: 3.3, sizeA: 12, priceB: 5.4, sizeB: 24 },
    subject: "the price per ounce of two package sizes",
    examples: [
      { title: "Cereal: 12 oz for $3.30 vs 24 oz for $5.40", values: { priceA: 3.3, sizeA: 12, priceB: 5.4, sizeB: 24 } },
      { title: "Coffee: 12 oz for $8.99 vs 32 oz for $21.99", values: { priceA: 8.99, sizeA: 12, priceB: 21.99, sizeB: 32 } },
      { title: "Shampoo: 13.5 oz for $6.49 vs 28 oz for $11.99", values: { priceA: 6.49, sizeA: 13.5, priceB: 11.99, sizeB: 28 } },
    ],
    intro: "The bigger package is not always the better deal. Enter the price and size in ounces of two products, and this price per ounce calculator shows what each ounce costs and how much more one is than the other. Use fluid ounces for drinks and weight ounces for food, but use the same kind for both items.",
    faq: [
      { q: "How do I calculate price per ounce?", a: "Divide the price by the number of ounces. A 12 oz box at $3.30 costs $3.30 ÷ 12 = 27.5 cents an ounce." },
      { q: "Is the shelf tag's unit price reliable?", a: "Usually, but stores sometimes use different units for neighbouring products: per ounce on one tag and per pound on another. Working it out yourself makes the comparison fair." },
      { q: "Is the bulk size always cheaper?", a: "No. Sales on small sizes often beat the bulk price, and a bigger pack only saves money if you use it before it spoils." },
    ],
    checks: [{ values: { priceA: 3.3, sizeA: 12, priceB: 5.4, sizeB: 24 }, expect: { unitA: 0.275, unitB: 0.225, diff: 22.2 } }],
  },

  // ---------- Health ----------
  {
    of: "bmi-calculator",
    slug: "bmi-calculator-for-women",
    keyword: "bmi calculator for women",
    volume: 74000,
    secondary: ["bmi for women", "healthy bmi for women"],
    set: { weight: 62, height: 165 },
    subject: "BMI for women",
    examples: [
      { title: "Woman 55 kg, 160 cm", values: { weight: 55, height: 160 } },
      { title: "Woman 78 kg, 168 cm", values: { weight: 78, height: 168 } },
      { title: "Woman 68 kg, 175 cm", values: { weight: 68, height: 175 } },
    ],
    intro: "Check your BMI as an adult woman. The formula and the WHO categories are the same for women and men: under 18.5 is underweight, 18.5 to 24.9 is healthy, 25 to 29.9 is overweight and 30 or more is obesity. Women naturally carry more body fat than men at the same BMI, so read the number alongside your waist size and how you feel.",
    faq: [
      { q: "Is BMI different for women?", a: "No. Adult BMI uses the same formula and the same cut-offs for women and men. What differs is body composition: at the same BMI, women typically have a higher body fat percentage." },
      { q: "Does BMI work during pregnancy?", a: "No. BMI is not used during pregnancy. Doctors use your pre-pregnancy BMI to set a healthy weight gain range instead." },
      { q: "Does BMI change with age for women?", a: "The adult categories stay the same, but muscle mass tends to fall with age and after menopause, so the same BMI can mean more body fat later in life." },
    ],
    checks: [{ values: { weight: 62, height: 165 }, expect: { bmi: 22.8, low: 50.4, high: 67.8, verdict: "healthy weight" } }],
  },
  {
    of: "bmi-calculator",
    slug: "bmi-calculator-for-men",
    keyword: "bmi calculator for men",
    volume: 60000,
    secondary: ["bmi for men", "healthy bmi for men"],
    set: { weight: 85, height: 180 },
    subject: "BMI for men",
    examples: [
      { title: "Man 72 kg, 178 cm", values: { weight: 72, height: 178 } },
      { title: "Man 98 kg, 183 cm", values: { weight: 98, height: 183 } },
      { title: "Man 64 kg, 185 cm", values: { weight: 64, height: 185 } },
    ],
    intro: "Check your BMI as an adult man. Men use the same formula and WHO categories as women: 18.5 to 24.9 is a healthy weight and 25 or more is overweight. Muscle weighs more than fat, though, so men who lift or play sport often read as overweight while being lean.",
    faq: [
      { q: "Is BMI different for men?", a: "No. The formula and the adult categories are the same for men and women. Men usually carry more muscle and less fat at the same BMI." },
      { q: "Why does my BMI say overweight when I am muscular?", a: "BMI only knows your weight and height, not what the weight is made of. For muscular men, a body fat measurement or waist size is a better guide." },
      { q: "What waist size should men aim for?", a: "Health bodies commonly flag a waist over 40 inches (102 cm) in men as a sign of higher risk, whatever the BMI." },
    ],
    checks: [{ values: { weight: 85, height: 180 }, expect: { bmi: 26.2, low: 59.9, high: 80.7, verdict: "overweight" } }],
  },
  {
    of: "calorie-calculator",
    slug: "bmr-calculator",
    keyword: "bmr calculator",
    volume: 165000,
    secondary: ["basal metabolic rate calculator", "mifflin st jeor calculator"],
    primaryOutput: "bmr",
    set: { sex: 5, age: 35, weight: 80, height: 180, activity: 1.2 },
    subject: "your basal metabolic rate (BMR)",
    examples: [
      { title: "Woman, 28, 60 kg, 165 cm", values: { sex: -161, age: 28, weight: 60, height: 165 } },
      { title: "Man, 50, 92 kg, 175 cm", values: { sex: 5, age: 50, weight: 92, height: 175 } },
      { title: "Woman, 62, 70 kg, 160 cm", values: { sex: -161, age: 62, weight: 70, height: 160 } },
    ],
    intro: "Your basal metabolic rate is the energy your body burns at complete rest, just to keep you alive: breathing, circulation and keeping warm. This BMR calculator uses the Mifflin-St Jeor equation, the one dietitians use most often, and also shows your daily calories once activity is added.",
    howTo: [
      "Choose your sex. The equation adds 5 for men and subtracts 161 for women.",
      "Enter your age, weight in kilograms and height in centimetres.",
      "Read your BMR. Set the activity level to see your total daily calorie needs too.",
    ],
    faq: [
      { q: "What is the difference between BMR and TDEE?", a: "BMR is what you burn at rest. TDEE (total daily energy expenditure) is your BMR multiplied by an activity factor, which is what you actually burn in a day." },
      { q: "Should I eat less than my BMR to lose weight?", a: "Generally no. Most guidance is to eat below your TDEE but not below your BMR, as very low intakes are hard to sustain and can cost muscle." },
      { q: "Why does BMR drop with age?", a: "Muscle mass tends to fall as we age, and muscle burns more energy than fat. Strength training helps slow that decline." },
    ],
    checks: [{ values: { sex: 5, age: 35, weight: 80, height: 180, activity: 1.2 }, expect: { bmr: 1755, maintain: 2106, lose: 1606, gain: 2606 } }],
  },
  {
    of: "calorie-calculator",
    slug: "calorie-calculator-for-women",
    keyword: "calorie calculator for women",
    volume: 33000,
    secondary: ["how many calories should a woman eat", "daily calories for women"],
    set: { sex: -161, age: 30, weight: 65, height: 165, activity: 1.375 },
    subject: "daily calorie needs for women",
    examples: [
      { title: "Woman, 24, 58 kg, 163 cm, moderately active", values: { sex: -161, age: 24, weight: 58, height: 163, activity: 1.55 } },
      { title: "Woman, 45, 80 kg, 170 cm, sedentary", values: { sex: -161, age: 45, weight: 80, height: 170, activity: 1.2 } },
      { title: "Woman, 35, 62 kg, 168 cm, very active", values: { sex: -161, age: 35, weight: 62, height: 168, activity: 1.725 } },
    ],
    intro: "Find out how many calories you need a day as a woman, to keep your weight steady, lose weight or gain it. The calculator uses the Mifflin-St Jeor equation with the female adjustment, then multiplies by your activity level. Women generally need fewer calories than men of the same size because they carry less muscle.",
    faq: [
      { q: "How many calories should a woman eat a day?", a: "It depends on size, age and activity. Health guidelines put most adult women somewhere between about 1,600 and 2,400 calories a day. The calculator narrows that down to your own numbers." },
      { q: "How fast can I lose weight on 500 calories less?", a: "A daily deficit of 500 calories is the classic guideline for losing about a pound a week, though real results vary as your body adapts." },
      { q: "Does this work during pregnancy or breastfeeding?", a: "No. Energy needs rise during pregnancy and breastfeeding, so ask your midwife or doctor for guidance instead." },
    ],
    checks: [{ values: { sex: -161, age: 30, weight: 65, height: 165, activity: 1.375 }, expect: { bmr: 1370, maintain: 1884, lose: 1384, gain: 2384 } }],
  },
  {
    of: "body-fat-calculator",
    slug: "body-fat-calculator-for-women",
    keyword: "body fat calculator for women",
    volume: 27000,
    secondary: ["body fat percentage women", "navy body fat calculator female"],
    set: { sex: 2, height: 64, neck: 13, waist: 30, hip: 38, weight: 140 },
    subject: "body fat percentage for women",
    examples: [
      { title: "5 ft 6 in, neck 12.5, waist 28, hips 37, 130 lb", values: { sex: 2, height: 66, neck: 12.5, waist: 28, hip: 37, weight: 130 } },
      { title: "5 ft 3 in, neck 13.5, waist 34, hips 42, 165 lb", values: { sex: 2, height: 63, neck: 13.5, waist: 34, hip: 42, weight: 165 } },
      { title: "5 ft 8 in, neck 13, waist 27, hips 36, 135 lb", values: { sex: 2, height: 68, neck: 13, waist: 27, hip: 36, weight: 135 } },
    ],
    intro: "Estimate your body fat with a tape measure. For women, the US Navy method uses height, neck, waist and hip measurements. On the American Council on Exercise scale, 21–24% is the fitness range for women and 25–31% is average. Measure in the morning, before eating, for the most consistent readings.",
    howTo: [
      "Measure your height in inches without shoes.",
      "Measure your neck just below the larynx, keeping the tape level.",
      "Measure your waist at its narrowest point, and your hips at their widest.",
      "Enter your weight to split the result into fat and lean mass.",
    ],
    faq: [
      { q: "What is a healthy body fat percentage for women?", a: "The American Council on Exercise lists 21–24% as fit and 25–31% as average for women. Below about 14% is athlete territory, and 32% or more is classed as obese." },
      { q: "Why do women have more body fat than men?", a: "Women carry more essential fat, around 10–13% compared with 2–5% in men, largely for hormonal and reproductive health." },
      { q: "How accurate is the tape measure method?", a: "The Navy formula is usually within a few percentage points of lab methods if you measure carefully. The trend over time matters more than any single reading." },
    ],
    checks: [{ values: { sex: 2, height: 64, neck: 13, waist: 30, hip: 38, weight: 140 }, expect: { bodyFat: 29.2, fatMass: 40.9, leanMass: 99.1 } }],
  },
  {
    of: "ideal-weight-calculator",
    slug: "ideal-weight-calculator-for-women",
    keyword: "ideal weight calculator for women",
    volume: 18000,
    secondary: ["ideal weight for women by height", "how much should i weigh female"],
    set: { sex: 2, feet: 5, inches: 5 },
    subject: "the ideal weight for a woman's height",
    examples: [
      { title: "Woman, 5 ft 2 in", values: { sex: 2, feet: 5, inches: 2 } },
      { title: "Woman, 5 ft 7 in", values: { sex: 2, feet: 5, inches: 7 } },
      { title: "Woman, 5 ft 10 in", values: { sex: 2, feet: 5, inches: 10 } },
    ],
    intro: "See a reference weight for your height as a woman. The Devine formula starts at 45.5 kg for a woman 5 ft tall and adds 2.3 kg for every inch above that. It was designed for medication dosing, so the calculator also shows the wider healthy BMI range, which suits most women better as a goal.",
    faq: [
      { q: "What is the ideal weight for a 5 ft 5 in woman?", a: "The Devine formula gives about 125.7 lb (57 kg). The healthy BMI range at that height runs from about 111 to 150 lb." },
      { q: "Why is the healthy range so wide?", a: "Frame size, muscle and where you carry weight all differ between women. A single ideal number cannot capture that, so the BMI range is the more useful target." },
      { q: "Does this work for women under 5 feet?", a: "The Devine formula is not meant for heights under 5 feet. Use the BMI range instead, or ask a doctor or dietitian." },
    ],
    checks: [{ values: { sex: 2, feet: 5, inches: 5 }, expect: { idealKg: 57, idealLb: 125.7, low: 111, high: 150 } }],
  },
  {
    of: "pace-calculator",
    slug: "marathon-pace-calculator",
    keyword: "marathon pace calculator",
    volume: 27000,
    secondary: ["marathon pace chart", "pace for a 4 hour marathon"],
    set: { distance: 42.195, hours: 4, minutes: 0, seconds: 0 },
    subject: "the pace you need for a marathon goal time",
    examples: [
      { title: "Sub-3 hour marathon", values: { distance: 42.195, hours: 2, minutes: 59, seconds: 59 } },
      { title: "3:30 marathon", values: { distance: 42.195, hours: 3, minutes: 30, seconds: 0 } },
      { title: "5 hour marathon", values: { distance: 42.195, hours: 5, minutes: 0, seconds: 0 } },
    ],
    intro: "Turn a marathon goal time into the pace you need to hold for 42.195 km (26.2 miles). Enter your target finish time and see the pace per kilometre and per mile, plus your average speed. Training and race watches show both units, so pick the one you train in.",
    howTo: [
      "Leave the distance at 42.195 km, the official marathon distance.",
      "Enter your goal finish time in hours, minutes and seconds.",
      "Read your target pace per km and per mile. Run your long runs about 45–90 seconds per mile slower than that.",
    ],
    faq: [
      raceFaq("marathon"),
      { q: "What pace is a 4 hour marathon?", a: "About 5 min 41 sec per kilometre, or 9 min 9 sec per mile, held for the full 26.2 miles." },
      { q: "Why does my watch show more than 42.2 km at the finish?", a: "Courses are measured on the shortest legal line, and most runners weave around others and corners, so GPS usually reads a little long. Aim a few seconds per mile faster than your target pace." },
    ],
    checks: [{ values: { distance: 42.195, hours: 4, minutes: 0, seconds: 0 }, expect: { paceKm: 5.6879, paceMile: 9.1538, speed: 10.55 } }],
  },
  {
    of: "pace-calculator",
    slug: "half-marathon-pace-calculator",
    keyword: "half marathon pace calculator",
    volume: 18000,
    secondary: ["half marathon pace chart", "pace for a 2 hour half marathon"],
    set: { distance: 21.0975, hours: 1, minutes: 55, seconds: 0 },
    subject: "the pace you need for a half marathon goal time",
    examples: [
      { title: "Sub-2 hour half marathon", values: { distance: 21.0975, hours: 1, minutes: 59, seconds: 59 } },
      { title: "1:45 half marathon", values: { distance: 21.0975, hours: 1, minutes: 45, seconds: 0 } },
      { title: "2:30 half marathon", values: { distance: 21.0975, hours: 2, minutes: 30, seconds: 0 } },
    ],
    intro: "Plan your half marathon from your goal time. The half is 21.0975 km (13.1 miles). Enter the finish time you are aiming for and see the pace per kilometre and per mile to hold all the way. Breaking two hours is the classic first goal, and the examples show the pace it takes.",
    howTo: [
      "Leave the distance at 21.0975 km, the official half marathon distance.",
      "Enter your goal time in hours, minutes and seconds.",
      "Read the pace per km and per mile, and practise it in your tempo runs.",
    ],
    faq: [
      raceFaq("half marathon"),
      { q: "What pace do I need to break 2 hours?", a: "Just under 5 min 41 sec per kilometre, or about 9 min 9 sec per mile. Enter 1:59:59 to see it exactly." },
      { q: "How do I predict my half marathon time?", a: "A common rule of thumb is to double a recent 10K time and add about 10 minutes, though endurance training makes a big difference." },
    ],
    checks: [{ values: { distance: 21.0975, hours: 1, minutes: 55, seconds: 0 }, expect: { paceKm: 5.4509, paceMile: 8.7723, speed: 11.01 } }],
  },
  {
    of: "pace-calculator",
    slug: "5k-pace-calculator",
    keyword: "5k pace calculator",
    h1: "5K Pace Calculator",
    volume: 14000,
    secondary: ["5k time calculator", "5k pace per mile"],
    set: { distance: 5, hours: 0, minutes: 28, seconds: 0 },
    subject: "the pace for a 5K goal time",
    examples: [
      { title: "Sub-20 minute 5K", values: { distance: 5, hours: 0, minutes: 19, seconds: 59 } },
      { title: "25 minute 5K", values: { distance: 5, hours: 0, minutes: 25, seconds: 0 } },
      { title: "35 minute 5K (walk-run)", values: { distance: 5, hours: 0, minutes: 35, seconds: 0 } },
    ],
    intro: "A 5K is 5 kilometres, or about 3.1 miles, and it is the most popular race distance for new runners. Enter your goal time and see the pace per kilometre and per mile you need to hold. It is also a handy way to check your parkrun result.",
    howTo: [
      "Leave the distance at 5 km.",
      "Enter your goal or finish time in minutes and seconds.",
      "Read your pace per km and per mile, and your average speed.",
    ],
    faq: [
      raceFaq("5K"),
      { q: "What is a good 5K time?", a: "It depends on age and experience. Many new runners finish in 30 to 40 minutes, while sub-25 is a common goal for regular club runners." },
      { q: "How do I get faster at 5K?", a: "Add one session of intervals each week, such as 400 m repeats slightly faster than goal pace, and keep most other runs easy." },
    ],
    checks: [{ values: { distance: 5, hours: 0, minutes: 28, seconds: 0 }, expect: { paceKm: 5.6, paceMile: 9.0123, speed: 10.71 } }],
  },

  // ---------- Finance ----------
  {
    of: "compound-interest-calculator",
    slug: "daily-compound-interest-calculator",
    keyword: "daily compound interest calculator",
    volume: 27000,
    secondary: ["compound interest calculator daily", "daily interest calculator"],
    set: { principal: 5000, rate: 4, years: 5, periods: 365 },
    subject: "interest that compounds every day",
    examples: [
      { title: "$5,000 at 4% for 5 years, daily vs monthly", values: { principal: 5000, rate: 4, years: 5, periods: 12 } },
      { title: "$20,000 in a 4.5% high-yield savings account for 3 years", values: { principal: 20000, rate: 4.5, years: 3, periods: 365 } },
      { title: "$1,000 at 10% for 20 years, compounded daily", values: { principal: 1000, rate: 10, years: 20, periods: 365 } },
    ],
    intro: "Most high-yield savings accounts and money market accounts compound interest daily. Enter your balance, the annual rate and how long you will save, and see what daily compounding adds. Switch compounding to monthly or yearly to compare: the extra from daily compounding is real, but smaller than most people expect.",
    howTo: [
      "Enter the starting balance.",
      "Enter the annual interest rate the account advertises (the APR, not the APY).",
      "Enter the number of years and keep compounding set to daily.",
      "Read the final balance and the interest earned.",
    ],
    faq: [
      { q: "Is daily compounding much better than monthly?", a: "Only slightly. On $5,000 at 4% for 5 years, daily compounding earns a few dollars more than monthly. The rate itself matters far more than how often it compounds." },
      { q: "What is the difference between APR and APY?", a: "APR is the simple annual rate. APY includes the effect of compounding, so a 4% APR compounded daily is roughly a 4.08% APY. Enter the APR here." },
      { q: "How is daily interest calculated?", a: "The bank divides the annual rate by 365, applies it to each day's balance and adds the interest to the account, so tomorrow's interest is earned on today's interest as well." },
    ],
    checks: [{ values: { principal: 5000, rate: 4, years: 5, periods: 365 }, expect: { balance: 6106.95, interest: 1106.95, growth: 22.1 } }],
  },
  {
    of: "roi-calculator",
    slug: "cagr-calculator",
    keyword: "cagr calculator",
    volume: 40000,
    secondary: ["compound annual growth rate calculator", "annualized return calculator"],
    primaryOutput: "annual",
    set: { invested: 10000, returned: 18000, years: 5 },
    subject: "the compound annual growth rate (CAGR) of an investment",
    examples: [
      { title: "$10,000 to $25,000 over 10 years", values: { invested: 10000, returned: 25000, years: 10 } },
      { title: "Revenue from $1.2M to $1.9M in 3 years", values: { invested: 1200000, returned: 1900000, years: 3 } },
      { title: "A $350,000 house sold for $480,000 after 7 years", values: { invested: 350000, returned: 480000, years: 7 } },
    ],
    intro: "CAGR is the steady yearly growth rate that would take a starting value to an ending value over a set number of years. It smooths out the ups and downs, which makes investments held for different lengths of time easy to compare. Enter the start value, the end value and the years.",
    howTo: [
      "Enter the starting value: what you invested, or revenue in the first year.",
      "Enter the ending value.",
      "Enter the number of years between the two.",
      "Read the CAGR, with the total return beside it.",
    ],
    faq: [
      { q: "How is CAGR calculated?", a: "CAGR = (end value ÷ start value)^(1 ÷ years) − 1. Growing from $10,000 to $18,000 in 5 years is 1.8^0.2 − 1, about 12.47% a year." },
      { q: "What is the difference between CAGR and ROI?", a: "ROI is the total gain over the whole period. CAGR spreads that gain into an equal yearly rate. An 80% ROI over 5 years is a CAGR of about 12.47%." },
      { q: "Does CAGR include money added along the way?", a: "No. CAGR assumes one starting amount and no deposits or withdrawals. For an account you keep adding to, use a money-weighted return instead." },
    ],
    checks: [{ values: { invested: 10000, returned: 18000, years: 5 }, expect: { annual: 12.47, roi: 80, gain: 8000 } }],
  },
  salaryPage(50000, 40000, {
    intro: "$50,000 a year is about $24 an hour for a full-time job: 40 hours a week for 52 paid weeks, or 2,080 hours. Use it to compare a salaried offer with an hourly one, or to see what your pay works out to on a shorter week or with unpaid time off. All figures are before tax.",
    examples: [["$50,000 on a 37.5-hour week", 37.5, 52], ["$50,000 with 2 unpaid weeks off", 40, 50], ["$50,000 on a 4-day, 32-hour week", 32, 52]],
    faq: [
      { q: "Is $50,000 a year a good salary?", a: "It is somewhat below the median pay of full-time US workers, and how far it goes depends heavily on where you live and the size of your household." },
      { q: "How much rent can I afford on $50,000 a year?", a: "The common 30% guideline gives about $1,250 a month. Many landlords run a similar test, asking for a gross income of 40 times the monthly rent." },
      { q: "What is $50,000 a year biweekly?", a: "With 26 pay periods a year, it is about $1,923.08 per paycheck before tax and deductions." },
    ],
  }, { hourly: 24.04, weekly: 961.54, monthly: 4166.67 }),
  salaryPage(75000, 27000, {
    intro: "Weighing a $75,000 salary against an hourly job? At 40 hours a week it works out to about $36 an hour, but salaried roles often expect more hours with no overtime pay. Enter the hours the job really takes to see what each hour is worth, plus your weekly and monthly pay before tax.",
    examples: [["$75,000 at 42.5 hours a week", 42.5, 52], ["$75,000 at 50 hours a week", 50, 52], ["$75,000 as a contractor billing 48 weeks", 40, 48]],
    faq: [
      { q: "Is $36 an hour the same as $75,000 a year?", a: "Very nearly. $36 an hour for 2,080 hours is $74,880. Hourly jobs pay overtime, though, and salaried jobs usually include paid holidays, so compare the benefits too." },
      { q: "What is $75,000 a year per month after tax?", a: "Before tax it is $6,250 a month. After federal and state income tax, Social Security and Medicare, many single filers take home somewhere around $4,700 to $5,100, depending on the state." },
      { q: "Why does working more hours lower my hourly rate?", a: "A salary is fixed, so spreading the same pay over more hours makes each hour worth less. At 50 hours a week, $75,000 is under $29 an hour." },
    ],
  }, { hourly: 36.06, weekly: 1442.31, monthly: 6250 }),
  salaryPage(100000, 33000, {
    intro: "A six-figure salary of $100,000 a year equals about $48 an hour on a standard 40-hour week. Many six-figure jobs run longer than that, so enter your real weekly hours to see your true hourly rate, alongside weekly and monthly pay before tax.",
    examples: [["$100,000 at 50 hours a week", 50, 52], ["$100,000 at 55 hours a week", 55, 52], ["$100,000 as a contractor working 46 weeks", 40, 46]],
    faq: [
      { q: "How much is $100,000 a year every two weeks?", a: "There are 26 biweekly pay periods in a year, so $100,000 is about $3,846.15 per paycheck before tax and deductions." },
      { q: "What hourly rate do I need to earn six figures?", a: "About $48.08 an hour at 40 hours a week for 52 weeks. Contractors who take unpaid time off need more: at 46 working weeks, it is about $54.35." },
      { q: "Is $100,000 a year before or after tax?", a: "Salaries are quoted before tax. Your take-home pay is lower after income tax, Social Security, Medicare and any retirement or benefit deductions." },
    ],
  }, { hourly: 48.08, weekly: 1923.08, monthly: 8333.33 }),
  affordOn(60000, 300, 15000, 22000, {
    q: "Can I buy a house on $60k a year?",
    a: "In many US markets, yes. With few other debts and a modest down payment, the 28/36 rule points to a home in the low-to-mid $200,000s at a 6.5% rate. FHA loans allow lower down payments if you have less saved.",
  }, { payment: 1400, loan: 221495.15, price: 236495.15 }),
  affordOn(150000, 800, 60000, 12000, {
    q: "Is the 28/36 rule a hard limit?",
    a: "No. It is a guideline many lenders start from. Some loan programmes allow higher debt-to-income ratios for borrowers with strong credit or large savings, but stretching that far leaves less room for other goals.",
  }, { payment: 3500, loan: 553737.87, price: 613737.87 }),
  {
    of: "savings-goal-calculator",
    slug: "down-payment-savings-calculator",
    keyword: "down payment savings calculator",
    volume: 9000,
    secondary: ["how long to save for a down payment", "saving for a house calculator"],
    set: { goal: 40000, months: 36, rate: 4 },
    subject: "how much to save each month for a house down payment",
    examples: [
      { title: "3.5% FHA down payment on a $300,000 home in 2 years", values: { goal: 10500, months: 24, rate: 4 } },
      { title: "10% down on a $400,000 home in 4 years", values: { goal: 40000, months: 48, rate: 4 } },
      { title: "20% down on a $350,000 home in 5 years", values: { goal: 70000, months: 60, rate: 4.25 } },
    ],
    intro: "Work out the monthly saving that gets you to a down payment on time. Enter the amount you need, how many months you have and the rate on your savings account, and see your monthly target and how much of the goal interest covers. Twenty percent down avoids PMI on a conventional loan, but many buyers put down much less.",
    howTo: [
      "Enter your down payment goal. Multiply the home price by the percentage you plan to put down.",
      "Enter the number of months until you want to buy.",
      "Enter the interest rate on your savings or high-yield account.",
      "Read the amount to save each month.",
    ],
    faq: [
      { q: "How much should I save for a down payment?", a: "Conventional loans allow as little as 3% down and FHA loans 3.5%, but putting down 20% avoids private mortgage insurance. Remember to save separately for closing costs, often 2–5% of the price." },
      { q: "Where should I keep down payment savings?", a: "Somewhere safe and easy to reach, such as a high-yield savings account, money market account or short-term CDs. Money needed in a few years is usually kept out of the stock market." },
      { q: "What if the monthly amount is too high?", a: "Extend the timeline, aim for a smaller down payment, or look at first-time buyer assistance programmes, which many states offer." },
    ],
    checks: [{ values: { goal: 40000, months: 36, rate: 4 }, expect: { monthly: 1047.63, deposited: 37714.68, interest: 2285.32 } }],
  },
];

const hourlyPage = (hourly: number, volume: number, page: Pick<Variant, "intro" | "faq"> & { examples: [string, number, number][] }, expect: Record<string, number>): Variant => ({
  of: "hourly-to-salary-calculator",
  slug: `${hourly}-dollars-an-hour-is-how-much-a-year`,
  keyword: `${hourly} dollars an hour is how much a year`,
  h1: `$${hourly} an Hour Is How Much a Year?`,
  volume,
  secondary: [`$${hourly} an hour annual salary`, `${hourly} an hour yearly`],
  set: { hourly, hours: 40, weeks: 52 },
  subject: `what $${hourly} an hour adds up to in a year`,
  examples: page.examples.map(([title, hours, weeks]) => ({ title, values: { hourly, hours, weeks } })),
  intro: page.intro,
  faq: page.faq,
  checks: [{ values: { hourly, hours: 40, weeks: 52 }, expect }],
});

const MORE_VARIANTS: Variant[] = [
  hourlyPage(20, 74000, {
    intro: "$20 an hour comes to $41,600 a year for a full-time job of 40 hours a week and 52 paid weeks. Many $20-an-hour jobs are part-time or have variable shifts, so enter the hours you actually work to see your yearly, monthly and biweekly pay before tax.",
    examples: [["$20 an hour, part-time 25 hours", 25, 52], ["$20 an hour, 32 hours a week", 32, 52], ["$20 an hour with 3 unpaid weeks off", 40, 49]],
    faq: [
      { q: "Is $20 an hour a good wage?", a: "It is well above the federal minimum wage of $7.25, though many states and cities set higher minimums. Whether it is enough depends mainly on local housing costs." },
      { q: "What is $20 an hour per month?", a: "About $3,466.67 a month before tax at 40 hours a week. Monthly pay is the yearly total divided by 12, because some months contain more working days than others." },
      { q: "How much rent can I afford on $20 an hour?", a: "Using the common 30% guideline, a full-time $41,600 income supports rent of about $1,040 a month." },
    ],
  }, { annual: 41600, monthly: 3466.67, biweekly: 1600, weekly: 800 }),
  hourlyPage(25, 60000, {
    intro: "At $25 an hour you earn $1,000 for a 40-hour week, which is $52,000 over a year of 52 paid weeks. Change the hours or weeks to match your schedule, including unpaid time off, and see your annual, monthly, biweekly and weekly pay before tax.",
    examples: [["$25 an hour at 37.5 hours a week", 37.5, 52], ["$25 an hour with 6 hours of weekly overtime counted at the normal rate", 46, 52], ["$25 an hour as a contractor working 46 weeks", 40, 46]],
    faq: [
      { q: "What is $25 an hour biweekly?", a: "$2,000 per paycheck before tax at 40 hours a week, with 26 biweekly paychecks in a year." },
      { q: "Is $52,000 a year the same as $25 an hour?", a: "Yes, for a standard 2,080-hour full-time year. Hourly workers are also paid overtime for extra hours, which salaried staff often are not." },
      { q: "How do contractors compare with employees at $25 an hour?", a: "Contractors usually pay both halves of Social Security and Medicare tax and fund their own benefits and time off, so they often need a noticeably higher rate to match an employee's $25." },
    ],
  }, { annual: 52000, monthly: 4333.33, biweekly: 2000, weekly: 1000 }),
  hourlyPage(30, 49000, {
    intro: "$30 an hour is $62,400 a year before tax if you work 40 hours a week for 52 paid weeks. That is $1,200 a week and $2,400 every two weeks. Adjust the hours and weeks to see what your own schedule pays.",
    examples: [["$30 an hour, 35-hour week", 35, 52], ["$30 an hour, 4 ten-hour days", 40, 52], ["$30 an hour, 48 working weeks", 40, 48]],
    faq: [
      { q: "What is $30 an hour per month?", a: "$5,200 a month before tax at 40 hours a week, or about $4,550 at 35 hours a week." },
      { q: "Is $62,400 a year a good salary?", a: "It is around the median pay of full-time US workers. In lower-cost areas it goes a long way; in expensive cities it is tighter for a family." },
      { q: "How much house can I afford on $30 an hour?", a: "Under the 28% rule, $62,400 a year supports a mortgage payment of up to about $1,456 a month for principal and interest, as long as other debts are low." },
    ],
  }, { annual: 62400, monthly: 5200, biweekly: 2400, weekly: 1200 }),
  percentOff(25, 80, 74000, [
    { q: "How do I work out 25% off in my head?", a: "Twenty-five percent is a quarter, so divide the price by four and take that off. A quarter of $80 is $20, so you pay $60." },
    { q: "Is 25% off the same as paying 75%?", a: "Yes. Multiplying the price by 0.75 gives the sale price in one step: $80 × 0.75 = $60." },
    { q: "Is 25% off better than $20 off?", a: "It depends on the price. Twenty-five percent beats $20 off on anything over $80 and loses below it; at exactly $80 they are the same." },
  ], [36, 59.99, 240]),
  percentOff(40, 75, 49000, [
    { q: "How do I calculate 40% off quickly?", a: "Find 10% by moving the decimal point one place left, then multiply by four. On $75, 10% is $7.50, so 40% is $30 and you pay $45." },
    { q: "Is 40% off and then 10% off the same as 50% off?", a: "No. The 10% comes off the already reduced price, so the two together equal 46% off, not 50%." },
    { q: "What do I pay at 40% off?", a: "Sixty percent of the original price. Multiplying by 0.6 gets you there directly." },
  ], [30, 89.5, 450]),
  percentOff(70, 120, 33000, [
    { q: "How do I work out 70% off?", a: "You pay 30% of the price, so multiply by 0.3. On $120, 30% is $36, which means you save $84." },
    { q: "Are 70% off sales real bargains?", a: "Sometimes. Deep clearance discounts are common at the end of a season, but check the original price against what the item normally sold for, since some reference prices are inflated." },
    { q: "Is 70% off the same as 50% plus 20% off?", a: "No. Taking 20% off an item already at half price leaves you paying 40%, which is 60% off in total, not 70%." },
  ], [15, 64, 300]),
  stateTax("Illinois", 6.25, 60, 33000, {
    intro: "Illinois charges 6.25% state sales tax on general merchandise, and counties, cities and transit districts add their own taxes. Combined rates vary widely, from close to the state rate in parts of downstate Illinois to 10.25% in Chicago.",
    examples: [["$60 at the 6.25% state rate", 60, 6.25], ["$60 in Chicago at 10.25%", 60, 10.25], ["$1,100 TV at 8.25%", 1100, 8.25]],
    faq: [
      { q: "Why is Chicago's sales tax so high?", a: "Chicago stacks the 6.25% state rate with Cook County, city and regional transit taxes, for a combined rate of 10.25% on most purchases, among the highest of any large US city." },
      { q: "Do I owe Illinois tax on online purchases?", a: "Most large online sellers now collect Illinois tax at checkout. If a seller did not, Illinois residents owe use tax on the purchase and can report it on their state income tax return." },
      { q: "Do Illinois shelf prices include sales tax?", a: "No. As in the rest of the US, prices on the shelf exclude sales tax; it is added at the register." },
    ],
  }, { tax: 3.75, total: 63.75 }),
  stateTax("Pennsylvania", 6, 120, 27000, {
    intro: "Pennsylvania's 6% sales tax applies almost everywhere in the state. Only Allegheny County, home to Pittsburgh, adds 1%, and Philadelphia adds 2%, so you pay 6%, 7% or 8% depending on where you shop.",
    examples: [["$120 at the 6% state rate", 120, 6], ["$120 in Pittsburgh (Allegheny County) at 7%", 120, 7], ["$120 in Philadelphia at 8%", 120, 8]],
    faq: [
      { q: "Is clothing taxed in Pennsylvania?", a: "Most everyday clothing and footwear is exempt from Pennsylvania sales tax. Some items, such as formal wear and accessories, are taxed." },
      { q: "Are groceries taxed in Pennsylvania?", a: "Most food bought to eat at home is exempt. Prepared food, soft drinks and restaurant meals are taxed." },
      { q: "Are services taxed in Pennsylvania?", a: "Some are, such as lawn care and building cleaning and maintenance, while many others, like haircuts and most professional services, are not." },
    ],
  }, { tax: 7.2, total: 127.2 }),
  stateTax("Ohio", 5.75, 200, 22000, {
    intro: "Ohio's state sales tax is 5.75%, and every county adds its own rate on top, so combined rates around the state commonly run from about 6.5% to 8%. Enter a price and your county's rate to see the tax.",
    examples: [["$200 at the 5.75% state rate", 200, 5.75], ["$200 in Cleveland (Cuyahoga County) at 8%", 200, 8], ["$35,000 car at 7.25%", 35000, 7.25]],
    faq: [
      { q: "Are groceries taxed in Ohio?", a: "Food sold for eating at home is generally exempt in Ohio. Prepared food, soft drinks and alcohol are taxed." },
      { q: "Do I pay Ohio sales tax on a car?", a: "Yes. Vehicle sales tax is based on the rate in the county where you live and is collected when the title is issued." },
      { q: "Does Ohio have a sales tax holiday?", a: "Yes, Ohio holds a sales tax holiday each summer, usually in early August, when qualifying items are exempt. Check the Ohio Department of Taxation for the current dates and limits." },
    ],
  }, { tax: 11.5, total: 211.5 }),
  stateTax("Washington", 6.5, 500, 27000, {
    intro: "Washington's state sales tax is 6.5%, and once city, county and transit taxes are added, most shoppers pay well over 8%. Because the state has no income tax on wages, sales tax carries much of the load.",
    examples: [["$500 at the 6.5% state rate", 500, 6.5], ["$500 at a 10% combined rate", 500, 10], ["$1,800 laptop at 9%", 1800, 9]],
    faq: [
      { q: "Why is sales tax so high in Washington?", a: "Washington has no state income tax on wages, so it relies heavily on sales tax. Combined rates in the Seattle area are above 10%." },
      { q: "Are groceries taxed in Washington?", a: "Most groceries are exempt. Prepared food, soft drinks and restaurant meals are taxed." },
      { q: "Is there extra tax on cars in Washington?", a: "Yes. Vehicle purchases pay the normal sales tax for your location plus a small additional motor vehicle sales tax." },
    ],
  }, { tax: 32.5, total: 532.5 }),
  stateTax("New Jersey", 6.625, 80, 22000, {
    intro: "New Jersey's sales tax is 6.625%, and unlike most states, towns and counties generally do not add their own, so the rate is the same almost everywhere. Participating shops in Urban Enterprise Zones charge half the rate.",
    examples: [["$80 at 6.625%", 80, 6.625], ["$1,250 sofa at 6.625%", 1250, 6.625], ["$80 in an Urban Enterprise Zone at 3.3125%", 80, 3.3125]],
    faq: [
      { q: "Is clothing taxed in New Jersey?", a: "Most clothing and footwear is exempt in New Jersey, so you usually pay no sales tax on everyday clothes. Accessories and some sports gear are taxed." },
      { q: "Are groceries taxed in New Jersey?", a: "Most food bought to prepare at home is exempt. Prepared meals, soft drinks and candy are taxed." },
      { q: "Are services taxed in New Jersey?", a: "Some are, such as landscaping, cleaning and tattooing, while most professional services are not." },
    ],
  }, { tax: 5.3, total: 85.3 }),
  stateTax("Georgia", 4, 150, 22000, {
    intro: "Georgia's state sales tax is just 4%, but almost every county adds local taxes for schools, roads and other projects, so most shoppers pay a combined rate of 7% or more.",
    examples: [["$150 at the 4% state rate", 150, 4], ["$150 at a 7% combined rate", 150, 7], ["$650 at 8%", 650, 8]],
    faq: [
      { q: "Are groceries taxed in Georgia?", a: "Groceries are exempt from Georgia's 4% state tax, but local sales taxes can still apply to them." },
      { q: "What are Georgia's local sales taxes for?", a: "Counties levy several local-option taxes, including SPLOST for capital projects and ESPLOST for school buildings, each approved by local voters." },
      { q: "Do I pay sales tax on a car in Georgia?", a: "No. Georgia charges a one-time title ad valorem tax (TAVT) on vehicles instead of sales tax." },
    ],
  }, { tax: 6, total: 156 }),
  {
    of: "target-heart-rate-calculator",
    slug: "fat-burning-heart-rate-calculator",
    keyword: "fat burning heart rate calculator",
    volume: 22000,
    secondary: ["fat burning zone calculator", "zone 2 heart rate calculator"],
    primaryOutput: "fatLow",
    set: { age: 40, resting: 70 },
    subject: "your fat-burning heart rate zone",
    examples: [
      { title: "Age 30, resting 62 bpm", values: { age: 30, resting: 62 } },
      { title: "Age 45, resting 75 bpm", values: { age: 45, resting: 75 } },
      { title: "Age 58, resting 68 bpm", values: { age: 58, resting: 68 } },
    ],
    intro: "The so-called fat-burning zone is steady, comfortable exercise at about 60–70% of your heart rate reserve, where a larger share of the energy you burn comes from fat. Enter your age and resting heart rate to find your range in beats per minute, worked out with the Karvonen method.",
    howTo: [
      "Enter your age.",
      "Enter your resting heart rate, measured for a full minute before you get out of bed.",
      "Read the fat-burning range, then keep your workouts inside it with a watch or chest strap.",
    ],
    faq: [
      { q: "Does the fat-burning zone burn the most fat?", a: "It burns the highest share of calories from fat, but harder exercise burns more calories in total. For losing fat, total calories burned and diet matter more than the zone you train in." },
      { q: "Is this the same as zone 2 training?", a: "Roughly. Zone 2 in five-zone systems is an easy, conversational effort that overlaps with the 60–70% range used here." },
      { q: "How long should I stay in this zone?", a: "Thirty to sixty minutes of steady exercise at this effort is typical. It is easy enough to do most days and builds an aerobic base." },
    ],
    checks: [{ values: { age: 40, resting: 70 }, expect: { max: 180, fatLow: 136, fatHigh: 147, low: 125, high: 164 } }],
  },
];

export const VARIANT_FORMULAS: FormulaTool[] = [...VARIANTS, ...MORE_VARIANTS].map(build);
