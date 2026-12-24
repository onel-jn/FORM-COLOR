export const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
export const pick = (list) => list[randInt(0, list.length - 1)];
export const uid = () => Math.random().toString(36).slice(2, 9);
