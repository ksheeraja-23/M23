export const characters = [
  { id: 'runner', name: 'Street Runner', icon: '↗', desc: 'Quick feet. Light frame.', stats: [5, 2, 3, 4], speed: 1.28, health: 78, aim: 1, stamina: 1.2, melee: 1, guns: 1, unlock: 0 },
  { id: 'bodyguard', name: 'Bodyguard', icon: '⬡', desc: 'Built to take a hit.', stats: [2, 5, 3, 3], speed: .82, health: 145, aim: 1, stamina: .95, melee: 1, guns: 1, unlock: 0 },
  { id: 'marksman', name: 'Marksman', icon: '◎', desc: 'Steady aim. Short wind.', stats: [3, 3, 5, 2], speed: 1, health: 96, aim: 1.22, stamina: .72, melee: 1, guns: 1, unlock: 0 },
  { id: 'brawler', name: 'Brawler', icon: '✳', desc: 'Hands hit hard. Guns hit soft.', stats: [3, 4, 2, 4], speed: 1.04, health: 115, aim: 1, stamina: 1, melee: 1.65, guns: .72, unlock: 0 },
  { id: 'medic', name: 'Medic', icon: '+', desc: 'Slowly recovers. Measured damage.', stats: [3, 3, 3, 4], speed: 1, health: 100, aim: 1, stamina: 1, melee: .85, guns: .82, unlock: 0 },
  { id: 'allrounder', name: 'All-Rounder', icon: '◇', desc: 'A little ready for everything.', stats: [4, 4, 4, 4], speed: 1.04, health: 105, aim: 1, stamina: 1, melee: 1, guns: 1, unlock: 400 },
];

export const themes = {
  'Neon Night': { sky: 0x15172e, ground: 0x28253c, accent: '#fa4ea1', cyan: '#53f6ff', fog: 105, exposure: 1.12 },
  'Tropical Beach': { sky: 0x79cde2, ground: 0xb9a777, accent: '#ff8066', cyan: '#32bba9', fog: 145, exposure: 1.25 },
  'Retro 80s': { sky: 0x261541, ground: 0x282443, accent: '#ff50cb', cyan: '#60e6ff', fog: 115, exposure: 1.15 },
  'Cyber Future': { sky: 0x081a31, ground: 0x182a3a, accent: '#25a8ff', cyan: '#65fcff', fog: 125, exposure: 1.1 },
  Vintage: { sky: 0x7e766c, ground: 0x92846d, accent: '#d88a67', cyan: '#c6b284', fog: 130, exposure: .92 },
};

export const times = ['Morning', 'Day', 'Afternoon', 'Evening', 'Night', 'Pitch Dark'];
export const weatherTypes = ['Clear', 'Cloudy', 'Rainy', 'Thunderstorm', 'Foggy'];
