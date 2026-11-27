// All page copy lives here so it is easy to edit (later this can come from the Express/Postgres API).
// Composition, dosage and claims are taken from the Shilajit Shots bottle label.

export const PRODUCT = {
  brand: 'DANVEDA',
  name: 'Shilajit Shots',
  tagline: 'A powerful Ayurvedic blend for health & energy',
  price: '₹ ___', // TODO: set real price
  buyUrl: '#', // TODO: store / checkout link
  whatsapp: 'https://wa.me/91XXXXXXXXXX?text=Hi%20Danveda%2C%20I%20want%20to%20order%20Shilajit%20Shots', // TODO: real number
  dosage: 'Take 10 ml daily, or as directed by a physician.',
};

export const INGREDIENTS = [
  {
    key: 'shilajit',
    name: 'Shilajit (Pure Siberian)',
    qty: '250 mg',
    desc: 'A potent mountain adaptogen for energy & vitality.',
    img: '/images/shilajit.png',
  },
  {
    key: 'swarn',
    name: 'Swarn Bhasm',
    qty: '50 mg',
    desc: 'A premium Ayurvedic bhasma for strength & overall wellness.',
    img: '/images/swarn.png',
  },
  {
    key: 'gokshura',
    name: 'Gokshura',
    qty: '100 mg',
    desc: 'Supports stamina, performance & men’s wellness.',
    img: '/images/gokshura.png',
  },
  {
    key: 'ashwagandha',
    name: 'Ashwagandha',
    qty: '100 mg',
    desc: 'Helps reduce stress, restore energy & build strength.',
    img: '/images/ashwagandha.png',
  },
  {
    key: 'honey',
    name: 'Red Honey',
    qty: '200 mg',
    desc: 'A natural source of energy, vitality & immunity.',
    img: '/images/honey.png',
  },
];

export const BENEFITS = [
  { icon: 'bolt', title: 'Boost Stamina & Energy', text: 'Built for long days and harder workouts.' },
  { icon: 'flex', title: 'Enhance Performance', text: 'Time-honoured herbs to help you perform at your best.' },
  { icon: 'shield', title: 'Strengthen Immunity', text: 'Traditional Rasayana support for your defences.' },
  { icon: 'run', title: 'Support Active Lifestyle', text: 'A daily ritual for people who keep moving.' },
];

export const BADGES = ['100% Natural', 'No Added Chemicals', 'Premium Quality'];
