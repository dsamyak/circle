// data/recap.js — Reflect Phase 3-question Grade 1 Circle Recap

export const RECAP_QUESTIONS = [
  {
    id: 'recap-1',
    prompt: 'What makes a circle different from a square or a triangle?',
    options: [
      { text: 'A circle is perfectly round with 0 pointy corners and 1 smooth curved line.', correct: true },
      { text: 'A circle has 4 straight sides.', correct: false },
      { text: 'A circle has 3 sharp corners.', correct: false },
      { text: 'A circle is stretched out like an egg.', correct: false },
    ],
    explanation: 'A true circle has 1 smooth, continuous curved side and ZERO pointy corners!',
  },
  {
    id: 'recap-2',
    prompt: 'Why is an egg or oval NOT a true circle?',
    options: [
      { text: 'An oval is stretched out, while a circle is perfectly round all the way around.', correct: true },
      { text: 'An oval has 4 corners.', correct: false },
      { text: 'An oval has straight flat sides.', correct: false },
      { text: 'Ovals are always blue.', correct: false },
    ],
    explanation: 'Even though an oval has no corners, it is squished or stretched. A true circle is equally round in every direction!',
  },
  {
    id: 'recap-3',
    prompt: 'Which set of real-world objects are ALL shaped like circles?',
    options: [
      { text: '🪙 Gold Coin, ⏰ Wall Clock, 🍕 Whole Pizza', correct: true },
      { text: '📕 Book, 🚪 Door, 📺 TV Screen', correct: false },
      { text: '🧀 Cheese Wedge, 🥚 Egg, 🧇 Square Waffle', correct: false },
      { text: '📦 Box, 🍉 Half Watermelon, 🧱 Brick', correct: false },
    ],
    explanation: 'Coins, wall clocks, and whole pizzas are round with no straight sides or corners!',
  },
];
