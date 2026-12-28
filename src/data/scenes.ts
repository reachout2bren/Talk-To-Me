export type Backdrop = 'cafe' | 'market' | 'street' | 'park' | 'study';

export interface Scene { id: string; title: string; about: string; backdrop: Backdrop; prompt: string }

export const SCENES: Scene[] = [
  { id: 'cafe', title: 'Order at a café', about: 'Drinks, food and paying', backdrop: 'cafe',
    prompt: 'You work at a small café and the learner is a customer who has just walked in. Take their order, offer something extra, then tell them the price.' },
  { id: 'meet', title: 'Meet someone new', about: 'Names, home, hobbies', backdrop: 'park',
    prompt: 'You and the learner have just met on a park bench. Get to know each other: names, where you live, work or studies, hobbies.' },
  { id: 'market', title: 'Shop at the market', about: 'Prices, amounts, bargaining', backdrop: 'market',
    prompt: 'You sell fruit and vegetables at a street market and the learner is a customer. Talk about what they need, amounts and prices. You can be talked into a small discount.' },
  { id: 'way', title: 'Ask the way', about: 'Places and directions', backdrop: 'street',
    prompt: 'You are a local. The learner stops you on the street to find a place. Ask where they want to go, give simple directions and check that they understood.' },
  { id: 'free', title: 'Talk about anything', about: 'You choose the topic', backdrop: 'study',
    prompt: 'A relaxed chat between friends. Ask what the learner would like to talk about today and follow their lead.' },
];

export interface Tutor { id: string; name: string; skin: string; shade: string; hair: string; top: string; collar: string; style: 'bob' | 'short' | 'bun' }

export const TUTORS: Tutor[] = [
  { id: 'mara', name: 'Mara', skin: '#f0b48f', shade: '#dc9670', hair: '#6b2d1f', top: '#1f6f8b', collar: '#ffffff', style: 'bob' },
  { id: 'kofi', name: 'Kofi', skin: '#8a5538', shade: '#6f4029', hair: '#1d1716', top: '#f5b921', collar: '#22223a', style: 'short' },
  { id: 'linh', name: 'Linh', skin: '#f3c9a0', shade: '#dfa87b', hair: '#20202c', top: '#d93820', collar: '#ffd9cf', style: 'bun' },
];
