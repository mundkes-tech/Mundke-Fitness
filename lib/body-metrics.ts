/*
 * BMI and daily calorie estimates (Mifflin-St Jeor). Pure functions: the
 * calculator runs them in the browser and nothing is stored or sent.
 * Results are general estimates, never advice.
 */

export type Sex = "male" | "female";
export type HeightUnit = "cm" | "ftin";

export const ACTIVITY_LEVELS = [
  { id: "sedentary", label: "Little or no exercise", factor: 1.2 },
  { id: "light", label: "Light exercise, 1 to 3 days a week", factor: 1.375 },
  { id: "moderate", label: "Moderate exercise, 3 to 5 days a week", factor: 1.55 },
  { id: "active", label: "Hard exercise, 6 to 7 days a week", factor: 1.725 },
  { id: "very-active", label: "Very hard exercise or a physical job", factor: 1.9 },
] as const;

export type ActivityId = (typeof ACTIVITY_LEVELS)[number]["id"];

export const LIMITS = {
  age: { min: 18, max: 100 },
  heightCm: { min: 120, max: 230 },
  weightKg: { min: 30, max: 250 },
};

/** BMI category boundaries (WHO adult categories). */
export const BMI_BANDS = [
  { id: "underweight", label: "Underweight", from: 0, to: 18.5 },
  { id: "healthy", label: "Healthy range", from: 18.5, to: 25 },
  { id: "overweight", label: "Overweight", from: 25, to: 30 },
  { id: "obese", label: "Obese", from: 30, to: Infinity },
] as const;

export function calculateBmi(weightKg: number, heightCm: number): number {
  const metres = heightCm / 100;
  return weightKg / (metres * metres);
}

export function bmiBand(bmi: number) {
  return BMI_BANDS.find((band) => bmi >= band.from && bmi < band.to) ?? BMI_BANDS[BMI_BANDS.length - 1];
}

/** Basal metabolic rate, Mifflin-St Jeor. */
export function calculateBmr(input: { weightKg: number; heightCm: number; age: number; sex: Sex }): number {
  const base = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age;
  return input.sex === "male" ? base + 5 : base - 161;
}

export function activityFactor(id: ActivityId): number {
  return ACTIVITY_LEVELS.find((level) => level.id === id)?.factor ?? 1.2;
}

export function feetInchesToCm(feet: number, inches: number): number {
  return (feet * 12 + inches) * 2.54;
}

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = cm / 2.54;
  let feet = Math.floor(totalInches / 12);
  let inches = Math.round(totalInches - feet * 12);
  if (inches === 12) {
    feet += 1;
    inches = 0;
  }
  return { feet, inches };
}

export type CalculatorInput = {
  age: string;
  sex: Sex | "";
  heightUnit: HeightUnit;
  heightCm: string;
  feet: string;
  inches: string;
  weightKg: string;
  activity: ActivityId;
};

export type FieldName = "age" | "sex" | "height" | "weightKg";

export type CalculatorResult = {
  bmi: number;
  band: (typeof BMI_BANDS)[number];
  bmr: number;
  calories: number;
};

function parse(value: string): number | null {
  if (value.trim() === "") return null;
  const number = Number(value.replace(",", "."));
  return Number.isFinite(number) ? number : NaN;
}

/** Field errors in plain language; an empty object means the input is valid. */
export function validateCalculator(input: CalculatorInput): Partial<Record<FieldName, string>> {
  const errors: Partial<Record<FieldName, string>> = {};

  const age = parse(input.age);
  if (age === null) errors.age = "Enter your age in years.";
  else if (Number.isNaN(age) || !Number.isInteger(age)) errors.age = "Enter your age as a whole number, for example 30.";
  else if (age < LIMITS.age.min) errors.age = "This calculator is for adults aged 18 and over.";
  else if (age > LIMITS.age.max) errors.age = "Enter an age between 18 and 100.";

  if (!input.sex) errors.sex = "Choose male or female. The calorie formula needs it.";

  const heightCm = heightInCm(input);
  if (heightCm === null) {
    errors.height = input.heightUnit === "cm" ? "Enter your height in centimetres." : "Enter your height in feet and inches.";
  } else if (Number.isNaN(heightCm) || heightCm < LIMITS.heightCm.min || heightCm > LIMITS.heightCm.max) {
    errors.height =
      input.heightUnit === "cm"
        ? "Enter a height between 120 and 230 cm."
        : "Enter a height between 3 ft 11 in and 7 ft 6 in.";
  }

  const weight = parse(input.weightKg);
  if (weight === null) errors.weightKg = "Enter your weight in kilograms.";
  else if (Number.isNaN(weight) || weight < LIMITS.weightKg.min || weight > LIMITS.weightKg.max) {
    errors.weightKg = "Enter a weight between 30 and 250 kg.";
  }

  return errors;
}

/** Height in cm from either unit; null when empty, NaN when not a number. */
export function heightInCm(input: Pick<CalculatorInput, "heightUnit" | "heightCm" | "feet" | "inches">): number | null {
  if (input.heightUnit === "cm") return parse(input.heightCm);
  const feet = parse(input.feet);
  const inches = parse(input.inches) ?? 0;
  if (feet === null) return null;
  if (Number.isNaN(feet) || Number.isNaN(inches) || inches < 0 || inches >= 12) return NaN;
  return feetInchesToCm(feet, inches);
}

export function calculate(input: CalculatorInput): CalculatorResult | null {
  if (Object.keys(validateCalculator(input)).length > 0 || !input.sex) return null;
  const heightCm = heightInCm(input) as number;
  const weightKg = Number(input.weightKg.replace(",", "."));
  const bmi = calculateBmi(weightKg, heightCm);
  const bmr = calculateBmr({ weightKg, heightCm, age: Number(input.age), sex: input.sex });
  return {
    bmi,
    band: bmiBand(bmi),
    bmr,
    calories: bmr * activityFactor(input.activity),
  };
}
