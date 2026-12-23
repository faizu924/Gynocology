export const DIET_PLAN_DETAILS = {
  Emila: {
    age: 24,
    gender: "Female",
    height: "169 cm",
    weight: "64 kg",
    bloodGroup: "A+ Positive",
    uhid: "BL-2025-0012",
    category: "Prenatal / General",
    dailyTarget: "2,000 – 2,200 Kcal",
    calories: 2200,

    meals: [
      {
        time: "07:00 AM",
        type: "Breakfast",
        name: "Vegetable Omelette",
        detail: "Whole wheat toast and fresh fruits",
        kcal: 350,
        tags: ["Suitable", "Protein Rich", "Iron", "Folic Acid"],
        icon: "🍳"
      },
      {
        time: "10:00 AM",
        type: "Mid-Morning",
        name: "Fruit Bowl",
        detail: "Seasonal fruits (banana, apple, papaya)",
        kcal: 180,
        tags: ["Fresh", "Fiber", "Vitamins"],
        icon: "🍎"
      },
      {
        time: "01:00 PM",
        type: "Lunch",
        name: "Grilled Salmon with Brown Rice",
        detail: "With steamed vegetables",
        kcal: 450,
        tags: ["Suitable", "Omega-3", "High Protein", "Heart Healthy"],
        icon: "🍱"
      },
      {
        time: "04:30 PM",
        type: "Evening Snack",
        name: "Mixed Nuts & Yogurt",
        detail: "Almonds, walnuts and low-fat yogurt",
        kcal: 200,
        tags: ["Calcium", "Protein", "Healthy Fats"],
        icon: "🥜"
      },
      {
        time: "07:30 PM",
        type: "Dinner",
        name: "Veggie Stir-Fry with Tofu",
        detail: "With quinoa and olive oil",
        kcal: 400,
        tags: ["Suitable", "Plant Protein", "Low Fat", "High Fiber"],
        icon: "🥗"
      },
      {
        time: "08:30 AM",
        type: "Breakfast Option",
        name: "Oats and Banana Porridge",
        detail: "Milk oats with banana and chia seeds",
        kcal: 280,
        tags: ["Fiber", "Calcium", "Energy"],
        icon: "🥣"
      },
      {
        time: "10:30 AM",
        type: "Mid-Morning Option",
        name: "Idli with Vegetable Sambar",
        detail: "Steamed idli with freshly prepared sambar",
        kcal: 220,
        tags: ["Balanced", "Protein", "Fiber"],
        icon: "🍲"
      },
      {
        time: "12:00 PM",
        type: "Lunch Option",
        name: "Spinach Paneer Sandwich",
        detail: "Whole wheat sandwich with cooked spinach and pasteurized paneer",
        kcal: 320,
        tags: ["Calcium", "Protein", "Iron"],
        icon: "🥪"
      },
      {
        time: "04:00 PM",
        type: "Evening Snack Option",
        name: "Chickpea and Cucumber Salad",
        detail: "Cooked chickpeas with cucumber and lemon",
        kcal: 190,
        tags: ["Plant Protein", "Fiber", "Fresh"],
        icon: "🥗"
      },
      {
        time: "07:00 PM",
        type: "Dinner Option",
        name: "Vegetable Khichdi",
        detail: "Rice, lentils and cooked seasonal vegetables",
        kcal: 350,
        tags: ["Balanced", "Fiber", "Comfort Food"],
        icon: "🍛"
      }
    ],

    benefits: [
      "Supports maternal and fetal health",
      "Rich in protein, iron and folic acid",
      "Maintains healthy weight gain",
      "Provides sustained energy",
      "Aids in fetal brain and bone development"
    ],

    notes: [
      "Stay well hydrated (2.5–3 L/day).",
      "Prefer whole grains and fresh, home-cooked meals.",
      "Limit processed, high-salt and deep-fried foods.",
      "Include iron, calcium and folic acid rich foods.",
      "Follow the plan consistently and report discomfort."
    ],

    restrictions: [
      "Avoid alcohol and unpasteurized dairy products.",
      "Avoid raw or undercooked seafood, meat and eggs.",
      "Choose low-mercury fish and follow clinician advice.",
      "Check food allergies before adding meals.",
      "Confirm supplements with the treating doctor."
    ],

    macros: {
      protein: 25,
      carbs: 50,
      fat: 25,
      proteinG: 130,
      carbsG: 260,
      fatG: 58
    }
  },

  Janani: {
    age: 48,
    gender: "Female",
    height: "172 cm",
    weight: "78 kg",
    bloodGroup: "O+ Positive",
    uhid: "BL-2025-0013",
    category: "Low Sugar / Diabetic",
    dailyTarget: "1,800 Kcal",
    calories: 1800,

    meals: [
      {
        time: "07:00 AM",
        type: "Breakfast",
        name: "Vegetable Oats",
        detail: "Oats with vegetables and boiled egg",
        kcal: 300,
        tags: ["Low Sugar", "High Fiber", "Protein"],
        icon: "🥣"
      },
      {
        time: "10:00 AM",
        type: "Mid-Morning",
        name: "Apple and Almonds",
        detail: "Small apple with a measured nut portion",
        kcal: 150,
        tags: ["Low GI", "Healthy Fats"],
        icon: "🍎"
      },
      {
        time: "01:00 PM",
        type: "Lunch",
        name: "Brown Rice with Grilled Chicken",
        detail: "Measured rice portion with vegetables",
        kcal: 450,
        tags: ["Lean Protein", "Fiber", "Balanced"],
        icon: "🍱"
      },
      {
        time: "04:30 PM",
        type: "Evening Snack",
        name: "Plain Yogurt and Seeds",
        detail: "Unsweetened yogurt with chia seeds",
        kcal: 150,
        tags: ["No Added Sugar", "Calcium"],
        icon: "🥛"
      },
      {
        time: "07:30 PM",
        type: "Dinner",
        name: "Grilled Fish with Vegetables",
        detail: "Grilled fish with steamed vegetables",
        kcal: 400,
        tags: ["Low Carb", "Protein", "Heart Healthy"],
        icon: "🥗"
      },
      {
        time: "08:30 AM",
        type: "Breakfast Option",
        name: "Multigrain Vegetable Dosa",
        detail: "Multigrain dosa with vegetable sambar",
        kcal: 260,
        tags: ["High Fiber", "Balanced", "Low Added Sugar"],
        icon: "🥞"
      },
      {
        time: "10:30 AM",
        type: "Mid-Morning Option",
        name: "Boiled Egg and Cucumber",
        detail: "Boiled egg with fresh cucumber slices",
        kcal: 130,
        tags: ["Protein", "Low Carb"],
        icon: "🥚"
      },
      {
        time: "01:30 PM",
        type: "Lunch Option",
        name: "Millet and Dal Bowl",
        detail: "Measured millet portion with dal and vegetables",
        kcal: 350,
        tags: ["Fiber", "Plant Protein", "Balanced"],
        icon: "🍲"
      },
      {
        time: "04:00 PM",
        type: "Evening Snack Option",
        name: "Roasted Chana Salad",
        detail: "Roasted chickpeas with cucumber and tomato",
        kcal: 160,
        tags: ["Protein", "Fiber", "No Added Sugar"],
        icon: "🥗"
      },
      {
        time: "07:00 PM",
        type: "Dinner Option",
        name: "Vegetable Soup with Paneer",
        detail: "Homemade vegetable soup with paneer",
        kcal: 280,
        tags: ["Protein", "Low Carb", "Balanced"],
        icon: "🍵"
      }
    ],

    benefits: [
      "Supports blood glucose management",
      "Encourages high-fiber food choices",
      "Provides balanced protein intake",
      "Limits added sugar consumption",
      "Supports heart-conscious food choices"
    ],

    notes: [
      "Monitor blood glucose as advised.",
      "Avoid sugary drinks and sweetened foods.",
      "Prefer whole grains and controlled portions.",
      "Maintain regular meal timings.",
      "Follow the prescribed medication schedule."
    ],

    restrictions: [
      "Avoid sugar-sweetened beverages.",
      "Limit refined carbohydrates and sweets.",
      "Avoid excessive fried and processed foods.",
      "Check carbohydrate portions with the dietitian.",
      "Follow individual food allergy restrictions."
    ],

    macros: {
      protein: 30,
      carbs: 40,
      fat: 30,
      proteinG: 135,
      carbsG: 180,
      fatG: 60
    }
  }
};


