import type { PlanInput, ProgrammeInput } from "@/lib/schemas";

/*
 * Seed content. Programmes describe the training on offer in plain terms.
 * Plans are SAMPLES for the demo site: replace them with real data before
 * launch. No trainers are seeded.
 */

export const programmes: ProgrammeInput[] = [
  {
    slug: "strength-training",
    name: "Strength training",
    summary: "Barbell, dumbbell and machine work built around a few main lifts.",
    description:
      "Squats, presses, pulls and hinges, with accessory work around them. Weights are chosen to suit you and logged from one session to the next.",
    level: "all",
    goodFor: ["Getting stronger", "Learning the main lifts", "Following a plan you can track"],
    whatToExpect: "A warm-up, one or two main lifts, then accessory work. Each session starts from where the last one ended.",
    order: 1,
  },
  {
    slug: "cardio",
    name: "Cardio",
    summary: "Cardio floor sessions, steady or in intervals.",
    description:
      "Steady efforts to build a base, intervals when you want them harder. Use the cardio floor on your own or join a conditioning class.",
    level: "all",
    goodFor: ["Building fitness", "Training around a busy week", "Pairing with strength work"],
    whatToExpect: "Pick a machine and a session length, then go steady or in intervals. Ask us how to set up any machine.",
    order: 2,
  },
  {
    slug: "functional-training",
    name: "Functional training",
    summary: "Carrying, pushing, pulling, lunging and rotating.",
    description:
      "Free weights and bodyweight work for movements you use outside the gym. Sessions mix strength and conditioning in short blocks.",
    level: "all",
    goodFor: ["All-round fitness", "Mixing strength and conditioning", "People who like variety"],
    whatToExpect: "Short blocks of work and rest. Each movement is shown before you start.",
    order: 3,
  },
  {
    slug: "group-classes",
    name: "Group classes",
    summary: "Coached group sessions, each with a set format.",
    description:
      "Turn up, warm up together, train together. Each class has a set format, so you know what the hour holds before you walk in.",
    level: "all",
    goodFor: ["Training with other people", "Following a set format", "Having a coach lead the session"],
    whatToExpect: "A coach runs the session from start to finish. Every exercise has an easier and a harder option.",
    order: 4,
  },
  {
    slug: "yoga-and-mobility",
    name: "Yoga and mobility",
    summary: "Slower sessions on range of motion, breathing and control.",
    description:
      "Yoga sequences and mobility drills that sit well alongside lifting and conditioning. Every pose has an easier option.",
    level: "all",
    goodFor: ["Slower-paced sessions", "Working on range of motion and breathing", "Pairing with lifting"],
    whatToExpect: "A slower pace, with time to settle into each position and clear cues along the way.",
    order: 5,
  },
  {
    slug: "beginner-programme",
    name: "Beginner programme",
    summary: "A structured start for people new to the gym.",
    description: "Learn the equipment, the main movements and how to plan a training week.",
    level: "beginner",
    goodFor: ["People new to the gym", "Coming back after a long break", "Learning at a steady pace"],
    whatToExpect: "Small groups, a steady pace and plenty of time for questions.",
    order: 6,
  },
];

export const plans: PlanInput[] = [
  {
    slug: "monthly",
    name: "Monthly",
    price: 1999,
    billingPeriod: "month",
    features: ["Gym floor access during opening hours", "All group classes", "Induction on your first visit"],
    isPopular: false,
    order: 1,
    isSample: true,
  },
  {
    slug: "quarterly",
    name: "Quarterly",
    price: 5499,
    billingPeriod: "quarter",
    features: [
      "Gym floor access during opening hours",
      "All group classes",
      "Induction on your first visit",
      "Membership options explained when we call",
    ],
    isPopular: true,
    order: 2,
    isSample: true,
  },
  {
    slug: "annual",
    name: "Annual",
    price: 17999,
    billingPeriod: "year",
    features: [
      "Gym floor access during opening hours",
      "All group classes",
      "Induction on your first visit",
      "Membership options explained when we call",
      "Two guest passes",
    ],
    isPopular: false,
    order: 3,
    isSample: true,
  },
];
