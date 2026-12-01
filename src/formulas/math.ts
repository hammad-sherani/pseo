import type { FormulaTool } from "./index";

export const MATH_FORMULAS: FormulaTool[] = [
  {
    slug: "percentage-calculator",
    cluster: "math",
    keyword: "percentage calculator",
    volume: 1500000,
    secondary: ["percent of a number", "what is x percent of y"],
    params: {
      inputs: [
        { key: "percent", label: "Percentage", unit: "%", default: 15, step: 0.5 },
        { key: "number", label: "Number", default: 200 },
      ],
      outputs: [{ key: "result", label: "Result", expr: "percent / 100 * number" }],
      summary: "{percent}% of {number} is {result}",
      formula: "Result = percentage ÷ 100 × number",
    },
    formula: {
      subject: "a percentage of any number",
      examples: [
        { title: "20% of 85", values: { percent: 20, number: 85 } },
        { title: "7.5% sales tax on 240", values: { percent: 7.5, number: 240 } },
        { title: "150% of 60", values: { percent: 150, number: 60 } },
      ],
    },
    editorial: {
      intro: "Find any percentage of any number: tax on a price, a share of a budget, a mark out of a total. Type the percentage and the number and the answer appears at once, with the working shown so you can check it.",
      faq: [
        { q: "How do I work out a percentage of a number in my head?", a: "Find 10% by moving the decimal point one place left, then scale. For 15% of 200: 10% is 20, 5% is half of that (10), so 15% is 30." },
        { q: "Is x% of y the same as y% of x?", a: "Yes. Multiplication works in either order, so 8% of 50 equals 50% of 8. Both are 4, and swapping can make mental maths easier." },
        { q: "Can a percentage be more than 100?", a: "Yes. 150% of a number is one and a half times it; 200% is double. Percentages above 100 are common for growth figures." },
      ],
    },
    checks: [{ values: { percent: 15, number: 200 }, expect: { result: 30, summary: "15% of 200 is 30" } }],
  },
  {
    slug: "percentage-change-calculator",
    cluster: "math",
    keyword: "percentage change calculator",
    volume: 200000,
    secondary: ["percent change calculator", "percentage difference calculator"],
    params: {
      inputs: [
        { key: "old", label: "Original value", default: 80 },
        { key: "new", label: "New value", default: 100 },
      ],
      outputs: [
        { key: "change", label: "Percentage change", unit: "%", expr: "(new - old) / abs(old) * 100", decimals: 2 },
        { key: "difference", label: "Difference", expr: "new - old" },
      ],
      summary: "Going from {old} to {new} is a change of {change}%",
      verdict: { of: "change", bands: [{ below: 0, text: "a decrease" }, { below: 1e-9, text: "no change" }, { text: "an increase" }] },
      formula: "Change = (new value − original value) ÷ |original value| × 100",
    },
    formula: {
      subject: "the percentage increase or decrease between two values",
      examples: [
        { title: "A price rising from $40 to $52", values: { old: 40, new: 52 } },
        { title: "Visitors falling from 1,250 to 900", values: { old: 1250, new: 900 } },
        { title: "A salary going from 48,000 to 51,000", values: { old: 48000, new: 51000 } },
      ],
    },
    editorial: {
      intro: "Measure how much something grew or shrank in percentage terms: prices, salaries, traffic, test scores. Enter the starting value and the new one to get the percentage change, the raw difference and whether it is an increase or a decrease.",
      faq: [
        { q: "Why is a 50% drop not undone by a 50% rise?", a: "Each percentage is taken from a different starting value. 100 falls 50% to 50, but a 50% rise from 50 only gets you to 75. You need a 100% rise to get back." },
        { q: "What is the difference between percentage change and percentage points?", a: "If a rate moves from 4% to 5%, it rose by 1 percentage point but by 25% in relative terms. Use points for differences between two percentages." },
        { q: "What if the original value is zero?", a: "Percentage change from zero is undefined, because you cannot divide by zero. Report the raw difference instead." },
      ],
    },
    checks: [
      { values: { old: 80, new: 100 }, expect: { change: 25, difference: 20, verdict: "an increase" } },
      { values: { old: 50, new: 40 }, expect: { change: -20, verdict: "a decrease" } },
    ],
  },
  {
    slug: "what-percent-calculator",
    cluster: "math",
    keyword: "what percent calculator",
    volume: 90000,
    secondary: ["x is what percent of y", "percentage of total"],
    params: {
      inputs: [
        { key: "part", label: "Part", default: 45 },
        { key: "whole", label: "Whole", default: 60 },
      ],
      outputs: [{ key: "percent", label: "Percentage", unit: "%", expr: "part / whole * 100", decimals: 2 }],
      summary: "{part} is {percent}% of {whole}",
      formula: "Percentage = part ÷ whole × 100",
    },
    formula: {
      subject: "what percentage one number is of another",
      examples: [
        { title: "A test score of 42 out of 50", values: { part: 42, whole: 50 } },
        { title: "18 of 240 survey answers", values: { part: 18, whole: 240 } },
        { title: "$350 of a $1,400 rent", values: { part: 350, whole: 1400 } },
      ],
    },
    editorial: {
      intro: "Turn a part and a whole into a percentage: a score out of a total, a share of a budget, the portion of a survey that answered yes. Enter both numbers to see what percent the first is of the second.",
      faq: [
        { q: "How do I turn a fraction into a percentage?", a: "Divide the top number by the bottom one and multiply by 100. Three quarters is 3 ÷ 4 = 0.75, which is 75%." },
        { q: "Can the part be bigger than the whole?", a: "Yes, and the answer will be over 100%. That is normal when comparing, say, this year's sales with last year's." },
      ],
    },
    checks: [{ values: { part: 45, whole: 60 }, expect: { percent: 75, summary: "45 is 75% of 60" } }],
  },
  {
    slug: "discount-calculator",
    cluster: "math",
    keyword: "discount calculator",
    volume: 165000,
    secondary: ["sale price calculator", "percent off calculator"],
    params: {
      inputs: [
        { key: "price", label: "Original price", format: "currency", default: 80, step: 1 },
        { key: "discount", label: "Discount", unit: "%", default: 25, step: 5 },
      ],
      outputs: [
        { key: "final", label: "Sale price", format: "currency", expr: "price * (1 - discount / 100)", decimals: 2 },
        { key: "savings", label: "You save", format: "currency", expr: "price - final", decimals: 2 },
      ],
      summary: "{discount}% off {price} is {final}, saving you {savings}",
      formula: "Sale price = original price × (1 − discount ÷ 100)",
    },
    formula: {
      subject: "the sale price after a percentage discount",
      examples: [
        { title: "30% off a $129 jacket", values: { price: 129, discount: 30 } },
        { title: "15% off a $899 laptop", values: { price: 899, discount: 15 } },
        { title: "A half-price $46 order", values: { price: 46, discount: 50 } },
      ],
    },
    editorial: {
      intro: "See what you will actually pay in a sale. Enter the original price and the percentage off to get the sale price and how much you save, before you get to the checkout.",
      faq: [
        { q: "Is 20% off and then another 20% off the same as 40% off?", a: "No. Stacked discounts multiply: the second 20% comes off the already reduced price, so the total is 36% off, not 40%." },
        { q: "Is sales tax included?", a: "No. Tax is normally added to the sale price at the till. Use the percentage calculator to add your local rate." },
      ],
    },
    checks: [{ values: { price: 80, discount: 25 }, expect: { final: 60, savings: 20 } }],
  },
  {
    slug: "tip-calculator",
    cluster: "math",
    keyword: "tip calculator",
    volume: 450000,
    secondary: ["gratuity calculator", "split bill calculator"],
    primaryOutput: "perPerson",
    params: {
      inputs: [
        { key: "bill", label: "Bill amount", format: "currency", default: 64.5, step: 1 },
        { key: "tipPercent", label: "Tip", unit: "%", default: 18, step: 1 },
        { key: "people", label: "Number of people", format: "integer", default: 2, min: 1, max: 20, step: 1 },
      ],
      outputs: [
        { key: "tip", label: "Tip", format: "currency", expr: "bill * tipPercent / 100", decimals: 2 },
        { key: "total", label: "Total with tip", format: "currency", expr: "bill + tip", decimals: 2 },
        { key: "perPerson", label: "Each person pays", format: "currency", expr: "total / max(1, round(people))", decimals: 2 },
      ],
      summary: "A {tipPercent}% tip on {bill} is {tip}, so the total is {total}: {perPerson} each for {people}",
      formula: "Tip = bill × tip % ÷ 100; each person pays (bill + tip) ÷ number of people",
    },
    formula: {
      subject: "the tip and each person's share of the bill",
      examples: [
        { title: "A $120 dinner for four at 20%", values: { bill: 120, tipPercent: 20, people: 4 } },
        { title: "A $38.40 lunch for one at 15%", values: { bill: 38.4, tipPercent: 15, people: 1 } },
        { title: "A $250 group meal for six at 18%", values: { bill: 250, tipPercent: 18, people: 6 } },
      ],
    },
    editorial: {
      intro: "Work out the tip and split the bill in one step. Enter the bill, pick a tip percentage and the number of people, and see the tip, the total and exactly what each person owes.",
      faq: [
        { q: "How much should I tip at a restaurant in the US?", a: "15–20% of the pre-tax bill is standard for table service, with 20% common in cities. Many people tip less for counter service." },
        { q: "Should I tip on the total before or after tax?", a: "Etiquette guides suggest tipping on the pre-tax amount. Enter the bill before tax here if you follow that rule." },
      ],
    },
    checks: [{ values: { bill: 100, tipPercent: 20, people: 4 }, expect: { tip: 20, total: 120, perPerson: 30 } }],
  },
  {
    slug: "sales-tax-calculator",
    cluster: "math",
    keyword: "sales tax calculator",
    volume: 300000,
    secondary: ["tax calculator", "price with tax calculator"],
    params: {
      inputs: [
        { key: "price", label: "Price before tax", format: "currency", default: 49.99, min: 0, step: 1 },
        { key: "rate", label: "Sales tax rate", unit: "%", default: 8.25, min: 0, max: 30, step: 0.25 },
      ],
      outputs: [
        { key: "total", label: "Total price", format: "currency", expr: "price * (1 + rate / 100)", decimals: 2 },
        { key: "tax", label: "Sales tax", format: "currency", expr: "total - price", decimals: 2 },
      ],
      summary: "{rate}% tax on {price} adds {tax}, for a total of {total}",
      formula: "Total = price × (1 + tax rate ÷ 100)",
    },
    formula: {
      subject: "the sales tax on a purchase and the total you pay",
      examples: [
        { title: "A $1,200 TV at 7.25%", values: { price: 1200, rate: 7.25 } },
        { title: "A $35 meal at 9.5%", values: { price: 35, rate: 9.5 } },
        { title: "A $28,000 car at 6%", values: { price: 28000, rate: 6 } },
      ],
    },
    editorial: {
      intro: "Add sales tax to any price. Enter the price before tax and your local rate to see exactly how much tax you will pay and the total at the register.",
      faq: [
        { q: "How do I find the price before tax from a total?", a: "Divide the total by 1 plus the rate as a decimal. At 8%, a $54 total is $54 ÷ 1.08 = $50 before tax." },
        { q: "Which US states have no statewide sales tax?", a: "Alaska, Delaware, Montana, New Hampshire and Oregon. Alaska still lets cities and boroughs charge their own local sales tax." },
        { q: "Why does my receipt differ by a cent?", a: "Stores usually work out tax per item or per receipt and round to the cent at different points, so totals can differ slightly from a single calculation." },
      ],
    },
    checks: [{ values: { price: 100, rate: 8 }, expect: { tax: 8, total: 108 } }],
  },
  {
    slug: "area-of-a-circle-calculator",
    cluster: "math",
    keyword: "area of a circle calculator",
    volume: 90000,
    secondary: ["circle calculator", "area of a circle formula"],
    params: {
      inputs: [{ key: "radius", label: "Radius", default: 5, min: 0, step: 0.5 }],
      outputs: [
        { key: "area", label: "Area", expr: "pi * radius ^ 2", decimals: 4 },
        { key: "circumference", label: "Circumference", expr: "2 * pi * radius", decimals: 4 },
        { key: "diameter", label: "Diameter", expr: "2 * radius", decimals: 4 },
      ],
      summary: "A circle with radius {radius} has an area of {area} and a circumference of {circumference}",
      formula: "Area = π × r²; circumference = 2 × π × r",
    },
    formula: {
      subject: "the area, circumference and diameter of a circle",
      examples: [
        { title: "A 12-inch pizza (radius 6 in)", values: { radius: 6 } },
        { title: "A garden bed with a 1.5 m radius", values: { radius: 1.5 } },
        { title: "A coin with a 1.2 cm radius", values: { radius: 1.2 } },
      ],
    },
    editorial: {
      intro: "Enter a circle's radius to get its area, circumference and diameter at once. Results are in the same unit you use for the radius, squared for the area.",
      faq: [
        { q: "What if I only know the diameter?", a: "Halve it to get the radius. A circle 10 cm across has a 5 cm radius and an area of about 78.54 cm²." },
        { q: "What value of π does this use?", a: "The full double-precision value, 3.141592653589793. Using 3.14 instead changes the answer by about 0.05%." },
        { q: "Why does a pizza twice as wide have four times the area?", a: "Area grows with the square of the radius. Doubling the radius multiplies r² by four, so a 16-inch pizza has four times the area of an 8-inch one." },
      ],
    },
    checks: [{ values: { radius: 5 }, expect: { area: 78.5398, circumference: 31.4159, diameter: 10 } }],
  },
  {
    slug: "pythagorean-theorem-calculator",
    cluster: "math",
    keyword: "pythagorean theorem calculator",
    volume: 165000,
    secondary: ["right triangle calculator", "a2 + b2 = c2 calculator"],
    params: {
      inputs: [
        { key: "a", label: "Side a", default: 3, min: 0, step: 1 },
        { key: "b", label: "Side b", default: 4, min: 0, step: 1 },
      ],
      outputs: [
        { key: "c", label: "Hypotenuse c", expr: "sqrt(a ^ 2 + b ^ 2)", decimals: 4 },
        { key: "area", label: "Area", expr: "a * b / 2", decimals: 4 },
        { key: "perimeter", label: "Perimeter", expr: "a + b + c", decimals: 4 },
      ],
      summary: "A right triangle with sides {a} and {b} has a hypotenuse of {c}",
      formula: "c = √(a² + b²)",
    },
    formula: {
      subject: "the hypotenuse of a right triangle",
      examples: [
        { title: "Sides of 5 and 12", values: { a: 5, b: 12 } },
        { title: "A ladder 2 m out from a wall, reaching 6 m up", values: { a: 2, b: 6 } },
        { title: "A 40 by 30 ft lot, corner to corner", values: { a: 40, b: 30 } },
      ],
    },
    editorial: {
      intro: "Find the longest side of a right triangle from the other two. Enter sides a and b to get the hypotenuse, plus the triangle's area and perimeter.",
      faq: [
        { q: "Does the Pythagorean theorem work for every triangle?", a: "No, only for triangles with a 90° angle. For other triangles use the law of cosines, which adds a correction term for the angle." },
        { q: "How do I find a missing short side?", a: "Rearrange the formula: a = √(c² − b²). With a hypotenuse of 13 and one side of 12, the other side is √(169 − 144) = 5." },
        { q: "What is a Pythagorean triple?", a: "Three whole numbers that fit a² + b² = c², such as 3-4-5, 5-12-13 and 8-15-17. Builders use 3-4-5 to check corners are square." },
      ],
    },
    checks: [{ values: { a: 3, b: 4 }, expect: { c: 5, area: 6, perimeter: 12 } }],
  },
  {
    slug: "fuel-cost-calculator",
    cluster: "math",
    keyword: "fuel cost calculator",
    volume: 90000,
    secondary: ["gas cost calculator", "trip cost calculator"],
    params: {
      inputs: [
        { key: "distance", label: "Trip distance", unit: "mi", default: 300, min: 0, step: 10 },
        { key: "mpg", label: "Fuel economy", unit: "mpg", default: 28, min: 1, max: 150, step: 1 },
        { key: "price", label: "Gas price per gallon", format: "currency", default: 3.5, min: 0, step: 0.05 },
      ],
      outputs: [
        { key: "cost", label: "Fuel cost", format: "currency", expr: "distance / mpg * price", decimals: 2 },
        { key: "gallons", label: "Fuel used", unit: "gal", expr: "distance / mpg", decimals: 2 },
        { key: "perMile", label: "Cost per mile", format: "currency", expr: "price / mpg", decimals: 3 },
      ],
      summary: "Driving {distance} miles at {mpg} mpg uses {gallons} gallons, costing {cost}",
      formula: "Fuel cost = distance ÷ mpg × price per gallon",
    },
    formula: {
      subject: "how much gas a trip will cost",
      examples: [
        { title: "A 450-mile road trip in a 32 mpg car", values: { distance: 450, mpg: 32, price: 3.4 } },
        { title: "A 1,200-mile move in a 15 mpg truck", values: { distance: 1200, mpg: 15, price: 3.9 } },
        { title: "A 30-mile daily commute at 25 mpg", values: { distance: 30, mpg: 25, price: 3.5 } },
      ],
    },
    editorial: {
      intro: "Estimate the gas bill for a road trip or commute. Enter the distance, your car's fuel economy and the price per gallon to get the total fuel cost, the gallons used and the cost per mile.",
      faq: [
        { q: "How do I convert L/100 km to mpg?", a: "Divide 235.2 by the L/100 km figure. A car using 7 L/100 km gets about 33.6 US mpg." },
        { q: "How do I split gas money for a shared trip?", a: "Divide the fuel cost by the number of people. Some groups also add a share of tolls and parking." },
        { q: "Why is my real fuel use higher than the rated mpg?", a: "Rated figures come from standard tests. Highway speed, air conditioning, roof racks, cold weather and heavy loads all lower real-world mpg." },
      ],
    },
    checks: [{ values: { distance: 300, mpg: 25, price: 3.5 }, expect: { gallons: 12, cost: 42, perMile: 0.14 } }],
  },
  {
    slug: "speed-calculator",
    cluster: "math",
    keyword: "speed calculator",
    volume: 74000,
    secondary: ["speed distance time calculator", "average speed calculator"],
    params: {
      inputs: [
        { key: "distance", label: "Distance", unit: "mi", default: 120, min: 0, step: 1 },
        { key: "hours", label: "Hours", default: 2, min: 0, step: 1 },
        { key: "minutes", label: "Minutes", default: 0, min: 0, max: 59, step: 1 },
      ],
      outputs: [
        { key: "mph", label: "Average speed", unit: "mph", expr: "distance / (hours + minutes / 60)", decimals: 2 },
        { key: "kmh", label: "Average speed (km/h)", unit: "km/h", expr: "mph * 1.609344", decimals: 2 },
      ],
      summary: "{distance} miles in {hours} h {minutes} min is an average of {mph} mph",
      formula: "Speed = distance ÷ time, with time in hours (minutes ÷ 60)",
    },
    formula: {
      subject: "average speed from a distance and a time",
      examples: [
        { title: "A 270-mile drive in 4 h 30 min", values: { distance: 270, hours: 4, minutes: 30 } },
        { title: "A 13.1-mile half marathon in 1 h 55 min", values: { distance: 13.1, hours: 1, minutes: 55 } },
        { title: "A 25-mile bike ride in 1 h 20 min", values: { distance: 25, hours: 1, minutes: 20 } },
      ],
    },
    editorial: {
      intro: "Work out your average speed for a drive, run, ride or flight. Enter the distance and how long it took, in hours and minutes, and get the average speed in miles per hour and kilometers per hour.",
      faq: [
        { q: "Is average speed the same as my top speed?", a: "No. Average speed is total distance divided by total time, so stops, traffic and slow stretches all pull it down even if you sometimes went much faster." },
        { q: "How do I find the time from speed and distance?", a: "Divide the distance by the speed. A 150-mile trip at an average of 50 mph takes 3 hours." },
        { q: "Why must minutes be converted?", a: "Speed in mph needs time in hours. Thirty minutes is 0.5 hours, so the calculator divides minutes by 60 before adding them to the hours." },
      ],
    },
    checks: [{ values: { distance: 120, hours: 2, minutes: 0 }, expect: { mph: 60, kmh: 96.56 } }],
  },
  {
    slug: "unit-price-calculator",
    cluster: "math",
    keyword: "unit price calculator",
    volume: 33000,
    secondary: ["price per unit calculator", "price comparison calculator"],
    params: {
      inputs: [
        { key: "priceA", label: "Item A price", format: "currency", default: 4.99, min: 0, step: 0.1 },
        { key: "sizeA", label: "Item A size (oz, g, count…)", default: 16, min: 0.01, step: 1 },
        { key: "priceB", label: "Item B price", format: "currency", default: 7.49, min: 0, step: 0.1 },
        { key: "sizeB", label: "Item B size (same unit)", default: 28, min: 0.01, step: 1 },
      ],
      outputs: [
        { key: "unitA", label: "Item A per unit", format: "currency", expr: "priceA / sizeA", decimals: 4 },
        { key: "unitB", label: "Item B per unit", format: "currency", expr: "priceB / sizeB", decimals: 4 },
        { key: "diff", label: "Item A vs item B per unit (+ = A pricier)", unit: "%", expr: "(unitA - unitB) / unitB * 100", decimals: 1 },
      ],
      summary: "Item A costs {unitA} per unit and item B costs {unitB}",
      verdict: { of: "diff", bands: [{ below: -0.05, text: "item A is the better deal" }, { below: 0.05, text: "about the same value" }, { text: "item B is the better deal" }] },
      formula: "Unit price = price ÷ size; compare the two unit prices",
    },
    formula: {
      subject: "which of two package sizes is better value",
      examples: [
        { title: "Cereal: $3.99 for 12 oz vs $5.49 for 18 oz", values: { priceA: 3.99, sizeA: 12, priceB: 5.49, sizeB: 18 } },
        { title: "Coffee pods: $8.99 for 12 vs $27.99 for 40", values: { priceA: 8.99, sizeA: 12, priceB: 27.99, sizeB: 40 } },
        { title: "Detergent: $11.99 for 64 loads vs $19.99 for 100 loads", values: { priceA: 11.99, sizeA: 64, priceB: 19.99, sizeB: 100 } },
      ],
    },
    editorial: {
      intro: "Find out which package is actually cheaper. Enter the price and size of two items, in the same unit, and the calculator shows the price per unit of each and which one is the better deal, so a bigger box or a sale tag cannot fool you.",
      faq: [
        { q: "Is the bigger package always cheaper per unit?", a: "No. Stores sometimes price large packs higher per unit, and a sale on the small size can flip the result. That is exactly what this comparison catches." },
        { q: "What unit should I use for size?", a: "Any unit, as long as both items use the same one: ounces, grams, sheets, loads or count. Convert first if one label is in ounces and the other in grams." },
        { q: "Does cheaper per unit always mean better value?", a: "Only if you will use it all. A bulk pack that spoils or expires before you finish it can cost more in the end." },
      ],
    },
    checks: [{ values: { priceA: 5, sizeA: 10, priceB: 8, sizeB: 20 }, expect: { unitA: 0.5, unitB: 0.4, diff: 25, verdict: "item B is the better deal" } }],
  },
  {
    slug: "grade-calculator",
    cluster: "math",
    keyword: "grade calculator",
    volume: 450000,
    secondary: ["grade percentage calculator", "test score calculator"],
    params: {
      inputs: [
        { key: "earned", label: "Points earned", default: 42, min: 0, step: 1 },
        { key: "possible", label: "Points possible", default: 50, min: 1, step: 1 },
      ],
      outputs: [
        { key: "percent", label: "Grade", unit: "%", expr: "earned / possible * 100", decimals: 1 },
        { key: "missed", label: "Points missed", expr: "possible - earned" },
      ],
      summary: "{earned} out of {possible} is {percent}%",
      verdict: { of: "percent", bands: [{ below: 60, text: "F" }, { below: 70, text: "D" }, { below: 80, text: "C" }, { below: 90, text: "B" }, { text: "A" }] },
      formula: "Grade % = points earned ÷ points possible × 100; letter grade on a 90/80/70/60 scale",
    },
    formula: {
      subject: "a percentage and letter grade from your score",
      examples: [
        { title: "18 out of 20 on a quiz", values: { earned: 18, possible: 20 } },
        { title: "71 out of 95 on a midterm", values: { earned: 71, possible: 95 } },
        { title: "112 out of 150 on a final", values: { earned: 112, possible: 150 } },
      ],
    },
    editorial: {
      intro: "Turn a test or assignment score into a percentage and letter grade. Enter the points you earned and the points possible to see your grade, the letter it maps to on the common US scale, and how many points you missed.",
      faq: [
        { q: "What grading scale does this use?", a: "The common US scale: 90% and above is an A, 80–89% a B, 70–79% a C, 60–69% a D and below 60% an F. Many schools add plus and minus grades or use different cut-offs, so check your syllabus." },
        { q: "How do I work out a weighted course grade?", a: "Multiply each category's percentage by its weight, then add them up. A test average of 85% worth 60% and homework of 95% worth 40% gives 85 × 0.6 + 95 × 0.4 = 89%." },
        { q: "Can I get over 100%?", a: "Yes, if extra credit pushes points earned above points possible. The letter grade still shows an A." },
      ],
    },
    checks: [
      { values: { earned: 42, possible: 50 }, expect: { percent: 84, missed: 8, verdict: "B" } },
      { values: { earned: 59, possible: 100 }, expect: { verdict: "F" } },
    ],
  },
  {
    slug: "square-footage-calculator",
    cluster: "math",
    keyword: "square footage calculator",
    volume: 165000,
    secondary: ["sq ft calculator", "square feet calculator"],
    params: {
      inputs: [
        { key: "length", label: "Length", unit: "ft", default: 12, min: 0, step: 0.5 },
        { key: "width", label: "Width", unit: "ft", default: 15, min: 0, step: 0.5 },
        { key: "price", label: "Price per sq ft (optional)", format: "currency", default: 4.5, min: 0, step: 0.25 },
      ],
      outputs: [
        { key: "sqft", label: "Area", unit: "sq ft", expr: "length * width", decimals: 2 },
        { key: "sqm", label: "Area (square meters)", unit: "m²", expr: "sqft * 0.09290304", decimals: 2 },
        { key: "sqyd", label: "Area (square yards)", unit: "sq yd", expr: "sqft / 9", decimals: 2 },
        { key: "cost", label: "Material cost", format: "currency", expr: "sqft * price", decimals: 2 },
      ],
      summary: "A {length} by {width} ft space is {sqft} sq ft, costing {cost} at {price} per sq ft",
      formula: "Area = length × width; 1 sq ft = 0.09290304 m²; 9 sq ft = 1 sq yd",
    },
    formula: {
      subject: "the area of a room or floor in square feet",
      examples: [
        { title: "A 10 × 12 ft bedroom", values: { length: 10, width: 12, price: 3 } },
        { title: "A 14.5 × 18 ft living room in laminate", values: { length: 14.5, width: 18, price: 2.25 } },
        { title: "A 20 × 22 ft garage floor coating", values: { length: 20, width: 22, price: 6 } },
      ],
    },
    editorial: {
      intro: "Measure a room, deck or lot in square feet and price the materials. Enter the length and width in feet and an optional price per square foot to get the area in square feet, square meters and square yards, and the total cost.",
      faq: [
        { q: "How do I measure an L-shaped room?", a: "Split it into rectangles, work out each one separately and add the areas together." },
        { q: "How much extra flooring should I buy?", a: "Installers commonly add about 10% for cuts and waste, more for diagonal layouts or patterned tiles." },
        { q: "How do I convert inches to feet first?", a: "Divide inches by 12. A wall of 12 ft 6 in is 12.5 ft." },
      ],
    },
    checks: [{ values: { length: 12, width: 15, price: 4.5 }, expect: { sqft: 180, sqm: 16.72, sqyd: 20, cost: 810 } }],
  },
  {
    slug: "electricity-cost-calculator",
    cluster: "math",
    keyword: "electricity cost calculator",
    volume: 49500,
    secondary: ["power consumption calculator", "kwh cost calculator"],
    primaryOutput: "monthly",
    params: {
      inputs: [
        { key: "watts", label: "Power use", unit: "W", default: 1000, min: 0, step: 10 },
        { key: "hours", label: "Hours per day", default: 3, min: 0, max: 24, step: 0.5 },
        { key: "rate", label: "Price per kWh", format: "currency", default: 0.17, min: 0, step: 0.01 },
      ],
      outputs: [
        { key: "kwh", label: "Energy per day", unit: "kWh", expr: "watts * hours / 1000", decimals: 3 },
        { key: "daily", label: "Cost per day", format: "currency", expr: "kwh * rate", decimals: 2 },
        { key: "monthly", label: "Cost per month (30 days)", format: "currency", expr: "kwh * rate * 30", decimals: 2 },
        { key: "yearly", label: "Cost per year", format: "currency", expr: "kwh * rate * 365", decimals: 2 },
      ],
      summary: "Running {watts} W for {hours} hours a day uses {kwh} kWh, about {monthly} a month",
      formula: "kWh per day = watts × hours ÷ 1,000; cost = kWh × price per kWh",
    },
    formula: {
      subject: "what an appliance costs to run",
      examples: [
        { title: "A 1,500 W space heater, 6 hours a day at $0.16", values: { watts: 1500, hours: 6, rate: 0.16 } },
        { title: "A 300 W gaming PC, 4 hours a day at $0.20", values: { watts: 300, hours: 4, rate: 0.2 } },
        { title: "A 10 W LED bulb, 8 hours a day at $0.15", values: { watts: 10, hours: 8, rate: 0.15 } },
      ],
    },
    editorial: {
      intro: "Find out what an appliance costs to run per day, month and year. Enter its power in watts, the hours you use it each day and your electricity price per kilowatt-hour from your bill.",
      faq: [
        { q: "Where do I find an appliance's wattage?", a: "On the label or plate on the back or bottom, or in the manual. If it lists amps instead, multiply amps by your voltage (120 V in the US) to get watts." },
        { q: "Where do I find my price per kWh?", a: "On your electricity bill. Divide the total charge by the kWh used to include delivery fees in an all-in rate." },
        { q: "Why does my fridge use less than its rating?", a: "Fridges, heaters and air conditioners cycle on and off, so they draw their full wattage only part of the time. Estimate the hours they actually run." },
      ],
    },
    checks: [{ values: { watts: 1000, hours: 3, rate: 0.15 }, expect: { kwh: 3, daily: 0.45, monthly: 13.5, yearly: 164.25 } }],
  },
];
