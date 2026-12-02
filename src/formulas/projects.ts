import type { FormulaTool } from "./index";

export const PROJECT_FORMULAS: FormulaTool[] = [
  {
    slug: "paint-calculator",
    cluster: "math",
    keyword: "paint calculator",
    volume: 74000,
    secondary: ["how much paint do i need", "wall paint calculator"],
    primaryOutput: "cans",
    params: {
      inputs: [
        { key: "length", label: "Room length", unit: "ft", default: 12, min: 1, step: 0.5 },
        { key: "width", label: "Room width", unit: "ft", default: 14, min: 1, step: 0.5 },
        { key: "height", label: "Wall height", unit: "ft", default: 8, min: 1, max: 30, step: 0.5 },
        { key: "openings", label: "Doors and windows", format: "integer", default: 3, min: 0, max: 30, step: 1 },
        { key: "coats", label: "Coats", default: 2, options: [{ value: 1, label: "1 coat" }, { value: 2, label: "2 coats" }, { value: 3, label: "3 coats" }] },
      ],
      outputs: [
        { key: "area", label: "Wall area to paint", unit: "sq ft", expr: "max(0, 2 * (length + width) * height - openings * 20)", decimals: 1 },
        { key: "gallons", label: "Paint needed", unit: "gal", expr: "area * coats / 350", decimals: 2 },
        { key: "cans", label: "Gallon cans to buy", format: "integer", expr: "ceil(gallons)" },
      ],
      summary: "{area} sq ft of wall at {coats} coats needs {gallons} gallons: buy {cans} gallon cans",
      formula: "Gallons = (2 × (length + width) × height − 20 sq ft per opening) × coats ÷ 350",
    },
    formula: {
      subject: "how much paint a room needs",
      examples: [
        { title: "Small bedroom 10 × 10 ft, one coat", values: { length: 10, width: 10, height: 8, openings: 2, coats: 1 } },
        { title: "Living room 18 × 15 ft with 9 ft walls", values: { length: 18, width: 15, height: 9, openings: 5, coats: 2 } },
        { title: "Bathroom 8 × 6 ft", values: { length: 8, width: 6, height: 8, openings: 2, coats: 2 } },
      ],
    },
    editorial: {
      intro: "Buy the right amount of paint the first time. Enter the room's length, width and wall height, the number of doors and windows, and how many coats you plan. The paint calculator works out the wall area, the gallons you need at a typical 350 sq ft per gallon, and how many gallon cans to buy.",
      faq: [
        { q: "How much does a gallon of paint cover?", a: "Most interior wall paint covers about 350 to 400 square feet per gallon on a smooth, primed surface. Rough or porous walls soak up more, so the calculator uses the cautious 350 figure." },
        { q: "Do I need two coats?", a: "Usually. Two coats give even colour and better durability, especially when changing colour. One coat can be enough when refreshing the same colour with a good-quality paint." },
        { q: "Does this include the ceiling?", a: "No, walls only. For a ceiling, multiply the length by the width and divide by 350 for each coat." },
      ],
    },
    checks: [{ values: { length: 12, width: 14, height: 8, openings: 3, coats: 2 }, expect: { area: 356, gallons: 2.03, cans: 3 } }],
  },
  {
    slug: "concrete-calculator",
    cluster: "math",
    keyword: "concrete calculator",
    volume: 165000,
    secondary: ["concrete slab calculator", "how many bags of concrete do i need"],
    primaryOutput: "yards",
    params: {
      inputs: [
        { key: "length", label: "Length", unit: "ft", default: 10, min: 0, step: 0.5 },
        { key: "width", label: "Width", unit: "ft", default: 10, min: 0, step: 0.5 },
        { key: "depth", label: "Thickness", unit: "in", default: 4, min: 1, max: 36, step: 0.5 },
      ],
      outputs: [
        { key: "cubicFeet", label: "Volume", unit: "cu ft", expr: "length * width * depth / 12", decimals: 2 },
        { key: "yards", label: "Concrete needed", unit: "cu yd", expr: "cubicFeet / 27", decimals: 2 },
        { key: "bags80", label: "80 lb bags", format: "integer", expr: "ceil(cubicFeet / 0.6)" },
        { key: "bags60", label: "60 lb bags", format: "integer", expr: "ceil(cubicFeet / 0.45)" },
      ],
      summary: "A {length} × {width} ft slab {depth} in thick needs {yards} cubic yards, or {bags80} bags of 80 lb",
      formula: "Cubic yards = length (ft) × width (ft) × thickness (in) ÷ 12 ÷ 27",
    },
    formula: {
      subject: "how much concrete a slab needs",
      examples: [
        { title: "Patio 12 × 16 ft, 4 in thick", values: { length: 12, width: 16, depth: 4 } },
        { title: "Driveway 20 × 24 ft, 6 in thick", values: { length: 20, width: 24, depth: 6 } },
        { title: "Shed base 8 × 10 ft, 4 in thick", values: { length: 8, width: 10, depth: 4 } },
      ],
    },
    editorial: {
      intro: "Work out how much concrete to order for a slab, patio or path. Enter the length and width in feet and the thickness in inches, and this concrete calculator gives the volume in cubic yards for a ready-mix order, plus the number of 80 lb or 60 lb bags if you are mixing it yourself.",
      faq: [
        { q: "How thick should a concrete slab be?", a: "Four inches is standard for patios, walkways and shed floors. Driveways that carry cars are usually 5 to 6 inches, and heavier loads need more, often with reinforcement." },
        { q: "How much extra concrete should I order?", a: "Add 5 to 10% for spillage, uneven ground and over-excavation. Running short mid-pour leaves a weak joint, so it is better to have a little left over." },
        { q: "How much does a bag of concrete make?", a: "An 80 lb bag of premix makes about 0.6 cubic feet and a 60 lb bag about 0.45 cubic feet. Beyond a cubic yard or two, ready-mix delivery is usually easier." },
      ],
    },
    checks: [{ values: { length: 10, width: 10, depth: 4 }, expect: { cubicFeet: 33.33, yards: 1.23, bags80: 56, bags60: 75 } }],
  },
  {
    slug: "gas-mileage-calculator",
    cluster: "math",
    keyword: "gas mileage calculator",
    volume: 33000,
    secondary: ["mpg calculator", "fuel economy calculator"],
    params: {
      inputs: [
        { key: "miles", label: "Miles driven", unit: "mi", default: 350, min: 1, step: 1 },
        { key: "gallons", label: "Gallons to refill", unit: "gal", default: 12.5, min: 0.1, step: 0.1 },
      ],
      outputs: [
        { key: "mpg", label: "Fuel economy", unit: "mpg", expr: "miles / gallons", decimals: 2 },
        { key: "l100", label: "Litres per 100 km", unit: "L/100 km", expr: "235.214583 / mpg", decimals: 2 },
        { key: "kml", label: "Kilometres per litre", unit: "km/L", expr: "mpg * 0.425144", decimals: 2 },
      ],
      summary: "{miles} miles on {gallons} gallons is {mpg} mpg, or {l100} L/100 km",
      formula: "MPG = miles driven ÷ gallons used",
    },
    formula: {
      subject: "your car's real fuel economy",
      examples: [
        { title: "Highway tank: 410 miles on 11.2 gallons", values: { miles: 410, gallons: 11.2 } },
        { title: "City driving: 228 miles on 12 gallons", values: { miles: 228, gallons: 12 } },
        { title: "Pickup towing: 160 miles on 14.5 gallons", values: { miles: 160, gallons: 14.5 } },
      ],
    },
    editorial: {
      intro: "Measure the mileage your car really gets. Fill the tank, reset the trip meter, drive as normal, then fill up again and note the gallons. Enter the miles and gallons and this gas mileage calculator shows miles per gallon, litres per 100 km and kilometres per litre.",
      howTo: [
        "Fill the tank to the top and reset your trip meter.",
        "Drive as you normally would until the tank is at least half empty.",
        "Fill up again and note the gallons it took to refill.",
        "Enter the miles on the trip meter and the gallons, and read your mpg.",
      ],
      faq: [
        { q: "Why is my mpg lower than the sticker rating?", a: "EPA ratings come from standard lab tests. Short trips, cold weather, idling, heavy loads, roof racks and fast highway speeds all cut real-world mileage." },
        { q: "How accurate is the fill-up method?", a: "It is accurate if you fill to the same level both times. Averaging over several tanks smooths out small differences at the pump." },
        { q: "How do I convert mpg to L/100 km?", a: "Divide 235.21 by the mpg. 28 mpg is about 8.4 L/100 km. A lower L/100 km figure means better economy." },
      ],
    },
    checks: [{ values: { miles: 350, gallons: 12.5 }, expect: { mpg: 28, l100: 8.4, kml: 11.9 } }],
  },
];

export const FITNESS_FORMULAS: FormulaTool[] = [
  {
    slug: "water-intake-calculator",
    cluster: "health",
    keyword: "water intake calculator",
    volume: 40000,
    secondary: ["how much water should i drink", "daily water intake"],
    params: {
      inputs: [
        { key: "weight", label: "Body weight", unit: "lb", default: 160, min: 50, max: 500, step: 1 },
        { key: "exercise", label: "Exercise per day", unit: "min", default: 30, min: 0, max: 300, step: 5 },
      ],
      outputs: [
        { key: "ounces", label: "Water per day", unit: "fl oz", expr: "weight * 0.5 + exercise / 30 * 12", decimals: 0 },
        { key: "liters", label: "Water per day (litres)", unit: "L", expr: "ounces * 0.0295735", decimals: 2 },
        { key: "cups", label: "8 oz glasses", expr: "ounces / 8", decimals: 1 },
      ],
      summary: "At {weight} lb with {exercise} minutes of exercise, aim for about {ounces} fl oz ({liters} L) of water a day",
      formula: "Ounces = body weight (lb) ÷ 2 + 12 oz per 30 minutes of exercise",
    },
    formula: {
      subject: "how much water to drink each day",
      examples: [
        { title: "130 lb, no exercise", values: { weight: 130, exercise: 0 } },
        { title: "200 lb, one hour at the gym", values: { weight: 200, exercise: 60 } },
        { title: "175 lb, 90 minutes of training", values: { weight: 175, exercise: 90 } },
      ],
    },
    editorial: {
      intro: "Get a daily water target from a widely used rule of thumb: half an ounce of water per pound of body weight, plus about 12 ounces for every 30 minutes of exercise. Enter your weight and activity and see the total in fluid ounces, litres and 8 oz glasses.",
      faq: [
        { q: "Does food and other drinks count?", a: "Yes. About a fifth of daily water typically comes from food, and tea, coffee, milk and other drinks count too. Treat the number as total fluid, not only plain water." },
        { q: "Is this an official recommendation?", a: "No, it is a practical estimate. The US National Academies suggest about 3.7 litres of total water a day for men and 2.7 litres for women from all sources. Needs rise in heat, at altitude and when pregnant or breastfeeding." },
        { q: "Can I drink too much water?", a: "It is rare but possible, mostly during long endurance events. Drinking to thirst and checking that your urine is pale yellow is a simple guide for most people." },
      ],
    },
    checks: [{ values: { weight: 160, exercise: 30 }, expect: { ounces: 92, liters: 2.72, cups: 11.5 } }],
  },
  {
    slug: "protein-calculator",
    cluster: "health",
    keyword: "protein calculator",
    volume: 60000,
    secondary: ["how much protein do i need", "protein intake calculator"],
    params: {
      inputs: [
        { key: "weight", label: "Body weight", unit: "kg", default: 70, min: 30, max: 250, step: 0.5 },
        {
          key: "factor", label: "Goal", default: 1.6,
          options: [
            { value: 0.8, label: "Sedentary adult (0.8 g/kg)" },
            { value: 1.2, label: "Active or over 65 (1.2 g/kg)" },
            { value: 1.6, label: "Building muscle (1.6 g/kg)" },
            { value: 2, label: "Losing fat while training (2.0 g/kg)" },
          ],
        },
        { key: "meals", label: "Meals per day", format: "integer", default: 4, min: 1, max: 8, step: 1 },
      ],
      outputs: [
        { key: "grams", label: "Protein per day", unit: "g", expr: "weight * factor", decimals: 0 },
        { key: "perMeal", label: "Protein per meal", unit: "g", expr: "grams / meals", decimals: 0 },
        { key: "calories", label: "Calories from protein", unit: "kcal", expr: "grams * 4", decimals: 0 },
      ],
      summary: "At {weight} kg and {factor} g per kg, aim for about {grams} g of protein a day, or {perMeal} g per meal",
      formula: "Protein (g) = body weight (kg) × grams per kg for your goal",
    },
    formula: {
      subject: "how much protein you need each day",
      examples: [
        { title: "60 kg, sedentary", values: { weight: 60, factor: 0.8, meals: 3 } },
        { title: "85 kg, building muscle", values: { weight: 85, factor: 1.6, meals: 4 } },
        { title: "72 kg, cutting while lifting", values: { weight: 72, factor: 2, meals: 5 } },
      ],
    },
    editorial: {
      intro: "Find a daily protein target for your body weight and goal. The baseline recommendation for adults is 0.8 grams per kilogram; people who train hard or want to build muscle typically aim for 1.6 g/kg or more. Enter your weight, pick a goal and see grams per day and per meal.",
      faq: [
        { q: "Why spread protein across meals?", a: "Research on muscle building suggests several meals with roughly 20 to 40 grams each work better than one large serving, so the per-meal figure is a useful target." },
        { q: "Can I use my weight in pounds?", a: "Divide pounds by 2.2 to get kilograms first: 165 lb is 75 kg." },
        { q: "Is high protein safe?", a: "For healthy adults, intakes up to about 2 g/kg are widely considered safe. People with kidney disease should follow their doctor's advice on protein." },
      ],
    },
    checks: [{ values: { weight: 70, factor: 1.6, meals: 4 }, expect: { grams: 112, perMeal: 28, calories: 448 } }],
  },
  {
    slug: "target-heart-rate-calculator",
    cluster: "health",
    keyword: "target heart rate calculator",
    volume: 33000,
    secondary: ["heart rate zone calculator", "karvonen calculator"],
    params: {
      inputs: [
        { key: "age", label: "Age", unit: "years", default: 35, min: 10, max: 100, step: 1 },
        { key: "resting", label: "Resting heart rate", unit: "bpm", default: 65, min: 30, max: 120, step: 1 },
      ],
      outputs: [
        { key: "max", label: "Estimated maximum heart rate", unit: "bpm", expr: "220 - age" },
        { key: "low", label: "Target zone from (50%)", unit: "bpm", expr: "round(resting + 0.5 * (max - resting))" },
        { key: "high", label: "Target zone up to (85%)", unit: "bpm", expr: "round(resting + 0.85 * (max - resting))" },
        { key: "fatLow", label: "Fat-burning zone from (60%)", unit: "bpm", expr: "round(resting + 0.6 * (max - resting))" },
        { key: "fatHigh", label: "Fat-burning zone up to (70%)", unit: "bpm", expr: "round(resting + 0.7 * (max - resting))" },
      ],
      summary: "At {age} with a resting rate of {resting} bpm, your target zone is {low}–{high} bpm; maximum is about {max} bpm",
      formula: "Target = resting HR + intensity × (220 − age − resting HR) (Karvonen)",
    },
    formula: {
      subject: "your target heart rate zones",
      examples: [
        { title: "Age 25, resting 60 bpm", values: { age: 25, resting: 60 } },
        { title: "Age 50, resting 72 bpm", values: { age: 50, resting: 72 } },
        { title: "Age 65, resting 58 bpm", values: { age: 65, resting: 58 } },
      ],
    },
    editorial: {
      intro: "Work out the heart rate to aim for during exercise. This calculator estimates your maximum heart rate as 220 minus your age, then uses the Karvonen method, which also takes your resting heart rate into account, to give a target zone of 50–85% of your heart rate reserve.",
      howTo: [
        "Enter your age.",
        "Measure your resting heart rate: count your pulse for 60 seconds just after waking, before getting up.",
        "Read your target zone, and the fat-burning range inside it.",
      ],
      faq: [
        { q: "What heart rate zone should I train in?", a: "Moderate exercise sits around 50–70% of your reserve and vigorous exercise around 70–85%. Most endurance training is done at the easier end, with shorter efforts at the top." },
        { q: "How accurate is 220 minus age?", a: "It is an average, and individuals can differ from it by 10 to 20 beats a minute. A supervised exercise test gives a true maximum if you need precision." },
        { q: "Do medications affect this?", a: "Yes. Beta-blockers and some other medicines lower heart rate, so these zones may not apply. Ask your doctor what range is right for you." },
      ],
    },
    checks: [{ values: { age: 35, resting: 65 }, expect: { max: 185, low: 125, high: 167, fatLow: 137, fatHigh: 149 } }],
  },
];
