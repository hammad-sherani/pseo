import type { FormulaParams } from "@/engines/formula";
import type { FormulaTool } from "./index";

// WHO adult categories; used by both BMI pages.
const BMI_VERDICT: FormulaParams["verdict"] = {
  of: "bmi",
  bands: [
    { below: 18.5, text: "underweight" },
    { below: 25, text: "healthy weight" },
    { below: 30, text: "overweight" },
    { text: "obesity" },
  ],
};

const BMI_FAQ = [
  { q: "What is a healthy BMI?", a: "For adults, the World Health Organization classes 18.5 to 24.9 as a healthy weight, 25 to 29.9 as overweight and 30 or more as obesity." },
  { q: "Is BMI accurate for everyone?", a: "No. BMI does not separate muscle from fat, so athletes can read as overweight, and it is not used for children or during pregnancy. Treat it as a screening number and talk to a doctor about your health." },
];

export const HEALTH_FORMULAS: FormulaTool[] = [
  {
    slug: "bmi-calculator",
    cluster: "health",
    keyword: "bmi calculator",
    volume: 1800000,
    secondary: ["body mass index calculator", "bmi calculator kg cm"],
    params: {
      inputs: [
        { key: "weight", label: "Weight", unit: "kg", default: 70, min: 20, max: 250, step: 0.5 },
        { key: "height", label: "Height", unit: "cm", default: 175, min: 100, max: 230, step: 1 },
      ],
      outputs: [
        { key: "bmi", label: "BMI", expr: "weight / (height / 100) ^ 2", decimals: 1 },
        { key: "low", label: "Healthy weight from", unit: "kg", expr: "18.5 * (height / 100) ^ 2", decimals: 1 },
        { key: "high", label: "Healthy weight up to", unit: "kg", expr: "24.9 * (height / 100) ^ 2", decimals: 1 },
      ],
      summary: "{weight} kg at {height} cm gives a BMI of {bmi}",
      verdict: BMI_VERDICT,
      formula: "BMI = weight (kg) ÷ height (m)²",
    },
    formula: {
      subject: "your body mass index (BMI)",
      examples: [
        { title: "60 kg at 165 cm", values: { weight: 60, height: 165 } },
        { title: "92 kg at 180 cm", values: { weight: 92, height: 180 } },
        { title: "50 kg at 172 cm", values: { weight: 50, height: 172 } },
      ],
    },
    editorial: {
      intro: "Check your body mass index from your weight in kilograms and height in centimetres. You get your BMI, the WHO category it falls in and the healthy weight range for your height.",
      faq: BMI_FAQ,
    },
    checks: [{ values: { weight: 70, height: 175 }, expect: { bmi: 22.9, low: 56.7, high: 76.3, verdict: "healthy weight" } }],
  },
  {
    slug: "bmi-calculator-pounds",
    cluster: "health",
    keyword: "bmi calculator in pounds and feet",
    volume: 60000,
    secondary: ["bmi calculator lbs", "bmi calculator feet inches"],
    params: {
      inputs: [
        { key: "weight", label: "Weight", unit: "lb", default: 160, min: 50, max: 550, step: 1 },
        { key: "feet", label: "Height (feet)", unit: "ft", default: 5, min: 3, max: 7, step: 1 },
        { key: "inches", label: "Height (inches)", unit: "in", default: 9, min: 0, max: 11, step: 1 },
      ],
      outputs: [
        { key: "bmi", label: "BMI", expr: "703 * weight / (feet * 12 + inches) ^ 2", decimals: 1 },
        { key: "low", label: "Healthy weight from", unit: "lb", expr: "18.5 * (feet * 12 + inches) ^ 2 / 703", decimals: 0 },
        { key: "high", label: "Healthy weight up to", unit: "lb", expr: "24.9 * (feet * 12 + inches) ^ 2 / 703", decimals: 0 },
      ],
      summary: "{weight} lb at {feet} ft {inches} in gives a BMI of {bmi}",
      verdict: BMI_VERDICT,
      formula: "BMI = 703 × weight (lb) ÷ height (in)²",
    },
    formula: {
      subject: "your BMI from pounds, feet and inches",
      examples: [
        { title: "135 lb at 5 ft 4 in", values: { weight: 135, feet: 5, inches: 4 } },
        { title: "210 lb at 6 ft 0 in", values: { weight: 210, feet: 6, inches: 0 } },
        { title: "118 lb at 5 ft 7 in", values: { weight: 118, feet: 5, inches: 7 } },
      ],
    },
    editorial: {
      intro: "Work out your BMI in US units: enter your weight in pounds and your height in feet and inches. You get your BMI, its category and the healthy weight range in pounds for your height.",
      faq: [
        { q: "Why is there a 703 in the formula?", a: "BMI is defined in kilograms and metres. Multiplying pounds per square inch by 703 converts it to the same scale, so the result matches the metric calculation." },
        ...BMI_FAQ.slice(1),
      ],
    },
    checks: [{ values: { weight: 160, feet: 5, inches: 9 }, expect: { bmi: 23.6, low: 125, high: 169, verdict: "healthy weight" } }],
  },
  {
    slug: "calorie-calculator",
    cluster: "health",
    keyword: "calorie calculator",
    volume: 1200000,
    secondary: ["tdee calculator", "bmr calculator", "maintenance calorie calculator"],
    params: {
      inputs: [
        // The option values are the Mifflin-St Jeor sex constants.
        { key: "sex", label: "Sex", default: 5, options: [{ value: 5, label: "Male" }, { value: -161, label: "Female" }] },
        { key: "age", label: "Age", unit: "years", default: 30, min: 15, max: 80, step: 1 },
        { key: "weight", label: "Weight", unit: "kg", default: 70, min: 30, max: 250, step: 0.5 },
        { key: "height", label: "Height", unit: "cm", default: 175, min: 120, max: 230, step: 1 },
        {
          key: "activity", label: "Activity level", default: 1.55,
          options: [
            { value: 1.2, label: "Sedentary (little or no exercise)" },
            { value: 1.375, label: "Light (exercise 1–3 days a week)" },
            { value: 1.55, label: "Moderate (exercise 3–5 days a week)" },
            { value: 1.725, label: "Very active (6–7 days a week)" },
            { value: 1.9, label: "Extra active (physical job or twice a day)" },
          ],
        },
      ],
      outputs: [
        { key: "maintain", label: "Calories to maintain weight", unit: "kcal/day", expr: "round((10 * weight + 6.25 * height - 5 * age + sex) * activity)" },
        { key: "bmr", label: "Basal metabolic rate (BMR)", unit: "kcal/day", expr: "round(10 * weight + 6.25 * height - 5 * age + sex)" },
        { key: "lose", label: "Mild weight loss (−500 kcal)", unit: "kcal/day", expr: "maintain - 500" },
        { key: "gain", label: "Mild weight gain (+500 kcal)", unit: "kcal/day", expr: "maintain + 500" },
      ],
      summary: "You burn about {maintain} kcal a day; your BMR is {bmr} kcal",
      formula: "BMR = 10 × weight (kg) + 6.25 × height (cm) − 5 × age + 5 (male) or − 161 (female); daily calories = BMR × activity factor",
    },
    formula: {
      subject: "how many calories you burn each day",
      examples: [
        { title: "A 25-year-old woman, 60 kg, 165 cm, sedentary", values: { sex: -161, age: 25, weight: 60, height: 165, activity: 1.2 } },
        { title: "A 40-year-old man, 90 kg, 182 cm, lightly active", values: { sex: 5, age: 40, weight: 90, height: 182, activity: 1.375 } },
        { title: "A 55-year-old woman, 72 kg, 160 cm, moderately active", values: { sex: -161, age: 55, weight: 72, height: 160, activity: 1.55 } },
      ],
    },
    editorial: {
      intro: "Estimate how many calories your body uses in a day. Enter your sex, age, weight, height and activity level to get your basal metabolic rate (BMR), the calories that keep your weight steady and targets for mild loss or gain.",
      faq: [
        { q: "Which formula does this calculator use?", a: "The Mifflin-St Jeor equation, published in 1990. Studies comparing BMR equations have found it among the most accurate for most adults, though any equation can be off by around 10% for an individual." },
        { q: "How fast will a 500-calorie deficit make me lose weight?", a: "Roughly 0.5 kg (about 1 lb) a week at first. Weight loss usually slows over time as your body adapts, so adjust your target every few weeks." },
        { q: "How low should I go?", a: "Common guidance is not to eat below about 1,200 kcal a day for women or 1,500 for men without medical supervision. Talk to a doctor or dietitian before a big change." },
      ],
    },
    checks: [
      { values: { sex: 5, age: 30, weight: 80, height: 180, activity: 1.55 }, expect: { bmr: 1780, maintain: 2759, lose: 2259 } },
      { values: { sex: -161, age: 25, weight: 60, height: 165, activity: 1.2 }, expect: { bmr: 1345, maintain: 1614 } },
    ],
  },
  {
    slug: "body-fat-calculator",
    cluster: "health",
    keyword: "body fat calculator",
    volume: 450000,
    secondary: ["body fat percentage calculator", "navy body fat calculator"],
    params: {
      inputs: [
        { key: "sex", label: "Sex", default: 1, options: [{ value: 1, label: "Male" }, { value: 2, label: "Female" }] },
        { key: "height", label: "Height", unit: "in", default: 70, min: 48, max: 90, step: 0.5 },
        { key: "neck", label: "Neck", unit: "in", default: 15, min: 8, max: 30, step: 0.25 },
        { key: "waist", label: "Waist (at the navel)", unit: "in", default: 34, min: 18, max: 80, step: 0.25 },
        { key: "hip", label: "Hips (women only)", unit: "in", default: 38, min: 20, max: 80, step: 0.25 },
        { key: "weight", label: "Weight", unit: "lb", default: 180, min: 60, max: 600, step: 1 },
      ],
      outputs: [
        {
          key: "bodyFat", label: "Body fat", unit: "%", decimals: 1,
          expr: "if(sex == 1, 86.010 * log10(waist - neck) - 70.041 * log10(height) + 36.76, 163.205 * log10(waist + hip - neck) - 97.684 * log10(height) - 78.387)",
        },
        { key: "fatMass", label: "Fat mass", unit: "lb", expr: "weight * bodyFat / 100", decimals: 1 },
        { key: "leanMass", label: "Lean mass", unit: "lb", expr: "weight - fatMass", decimals: 1 },
      ],
      summary: "Your estimated body fat is {bodyFat}%: {fatMass} lb of fat and {leanMass} lb of lean mass",
      formula: "US Navy method (inches). Men: 86.010 × log10(waist − neck) − 70.041 × log10(height) + 36.76. Women: 163.205 × log10(waist + hips − neck) − 97.684 × log10(height) − 78.387",
    },
    formula: {
      subject: "your body fat percentage with a tape measure",
      examples: [
        { title: "A man, 5 ft 9 in, neck 16 in, waist 36 in, 195 lb", values: { sex: 1, height: 69, neck: 16, waist: 36, weight: 195 } },
        { title: "A woman, 5 ft 5 in, neck 13 in, waist 30 in, hips 37 in, 145 lb", values: { sex: 2, height: 65, neck: 13, waist: 30, hip: 37, weight: 145 } },
        { title: "A man, 6 ft 1 in, neck 15.5 in, waist 32 in, 175 lb", values: { sex: 1, height: 73, neck: 15.5, waist: 32, weight: 175 } },
      ],
    },
    editorial: {
      intro: "Estimate your body fat percentage with nothing more than a tape measure. Enter your height and your neck and waist measurements (plus hips for women) and get your body fat, fat mass and lean mass using the US Navy circumference method.",
      faq: [
        { q: "How accurate is the Navy method?", a: "For most people it lands within a few percentage points of lab methods such as DEXA scans. Measure the same way each time and it is good for tracking change." },
        { q: "How should I measure?", a: "Measure the neck just below the larynx and the waist at the navel for men or at the narrowest point for women, and the hips at their widest. Keep the tape level and snug, not tight." },
        { q: "What is a healthy body fat percentage?", a: "Ranges vary by age and source. The American Council on Exercise lists about 18–24% as average for men and 25–31% for women, with lower figures for athletes." },
      ],
    },
    checks: [
      { values: { sex: 1, height: 70, neck: 15, waist: 34, hip: 38, weight: 180 }, expect: { bodyFat: 17.5, fatMass: 31.5, leanMass: 148.5 } },
      { values: { sex: 2, height: 65, neck: 13, waist: 30, hip: 37, weight: 145 }, expect: { bodyFat: 27.3 } },
    ],
  },
  {
    slug: "ideal-weight-calculator",
    cluster: "health",
    keyword: "ideal weight calculator",
    volume: 135000,
    secondary: ["ideal body weight calculator", "healthy weight for my height"],
    params: {
      inputs: [
        { key: "sex", label: "Sex", default: 1, options: [{ value: 1, label: "Male" }, { value: 2, label: "Female" }] },
        { key: "feet", label: "Height (feet)", unit: "ft", default: 5, min: 5, max: 7, step: 1 },
        { key: "inches", label: "Height (inches)", unit: "in", default: 10, min: 0, max: 11, step: 1 },
      ],
      outputs: [
        { key: "idealKg", label: "Ideal weight (Devine)", unit: "kg", expr: "if(sex == 1, 50, 45.5) + 2.3 * (feet * 12 + inches - 60)", decimals: 1 },
        { key: "idealLb", label: "Ideal weight (Devine)", unit: "lb", expr: "idealKg * 2.20462", decimals: 1 },
        { key: "low", label: "Healthy BMI range from", unit: "lb", expr: "18.5 * (feet * 12 + inches) ^ 2 / 703", decimals: 0 },
        { key: "high", label: "Healthy BMI range up to", unit: "lb", expr: "24.9 * (feet * 12 + inches) ^ 2 / 703", decimals: 0 },
      ],
      summary: "At {feet} ft {inches} in, the Devine formula gives an ideal weight of {idealLb} lb; a healthy BMI range is {low}–{high} lb",
      formula: "Devine: men 50 kg, women 45.5 kg, plus 2.3 kg for every inch over 5 ft. Healthy range: BMI 18.5–24.9",
    },
    formula: {
      subject: "an ideal body weight for your height",
      examples: [
        { title: "A man, 6 ft 0 in", values: { sex: 1, feet: 6, inches: 0 } },
        { title: "A woman, 5 ft 4 in", values: { sex: 2, feet: 5, inches: 4 } },
        { title: "A woman, 5 ft 8 in", values: { sex: 2, feet: 5, inches: 8 } },
      ],
    },
    editorial: {
      intro: "See a reference weight for your height and sex, alongside the full healthy weight range. Enter your height in feet and inches to get the Devine formula's ideal weight in kilograms and pounds and the weight range that keeps your BMI between 18.5 and 24.9.",
      faq: [
        { q: "What is the Devine formula?", a: "A formula from the 1970s, written to estimate drug doses, that is still the most widely quoted ideal-weight equation. It does not consider frame size or muscle, so treat it as a reference point, not a target." },
        { q: "Why show a range as well?", a: "Healthy weight is a range, not a single number. The BMI range shows every weight for your height that falls in the standard healthy category." },
        { q: "Does it work under 5 feet?", a: "The Devine formula was designed for people 5 ft and taller, so this calculator starts at 5 ft. Use the BMI range for shorter heights." },
      ],
    },
    checks: [
      { values: { sex: 1, feet: 5, inches: 10 }, expect: { idealKg: 73, idealLb: 160.9 } },
      { values: { sex: 2, feet: 5, inches: 4 }, expect: { idealKg: 54.7 } },
    ],
  },
  {
    slug: "pace-calculator",
    cluster: "health",
    keyword: "pace calculator",
    volume: 135000,
    secondary: ["running pace calculator", "min per km calculator"],
    params: {
      inputs: [
        { key: "distance", label: "Distance", unit: "km", default: 10, min: 0.1, step: 0.1 },
        { key: "hours", label: "Hours", default: 0, min: 0, step: 1 },
        { key: "minutes", label: "Minutes", default: 50, min: 0, max: 59, step: 1 },
        { key: "seconds", label: "Seconds", default: 0, min: 0, max: 59, step: 1 },
      ],
      outputs: [
        { key: "paceKm", label: "Pace per km", format: "minutes", expr: "(hours * 60 + minutes + seconds / 60) / distance" },
        { key: "paceMile", label: "Pace per mile", format: "minutes", expr: "paceKm * 1.609344" },
        { key: "speed", label: "Speed", unit: "km/h", expr: "distance / ((hours * 60 + minutes + seconds / 60) / 60)", decimals: 2 },
      ],
      summary: "{distance} km in {hours} h {minutes} min {seconds} s is {paceKm} per km, or {paceMile} per mile",
      formula: "Pace = total time in minutes ÷ distance; per mile = pace per km × 1.609344",
    },
    formula: {
      subject: "your running pace per kilometer and per mile",
      examples: [
        { title: "A 5 km parkrun in 27 min 30 s", values: { distance: 5, hours: 0, minutes: 27, seconds: 30 } },
        { title: "A half marathon (21.0975 km) in 1 h 55 min", values: { distance: 21.0975, hours: 1, minutes: 55, seconds: 0 } },
        { title: "A marathon (42.195 km) in 4 h", values: { distance: 42.195, hours: 4, minutes: 0, seconds: 0 } },
      ],
    },
    editorial: {
      intro: "Turn a race time into a pace you can train at. Enter the distance in kilometers and your finish time to get your pace per kilometer and per mile, plus your average speed, for anything from a 5K to a marathon.",
      faq: [
        { q: "How do I find the pace I need for a goal time?", a: "Enter the race distance and your goal time. The pace shown is what you need to hold on average; most runners aim to run the second half a little faster than the first." },
        { q: "What are the official race distances?", a: "A marathon is 42.195 km and a half marathon 21.0975 km. A 5K and a 10K are 5 and 10 km." },
        { q: "How do I convert pace per km to per mile?", a: "Multiply by 1.609344, because a mile is that many kilometers. A 5:00 per km pace is about 8:03 per mile." },
      ],
    },
    checks: [{ values: { distance: 10, hours: 0, minutes: 50, seconds: 0 }, expect: { paceKm: 5, paceMile: 8.05, speed: 12 } }],
  },
];
