export function rollD20() {
  return Math.floor(Math.random() * 20) + 1;
}

export function isSuccess(roll: number, difficulty: number) {
  return roll >= difficulty;
}
