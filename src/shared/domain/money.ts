/** Amount in cents of quetzal. Integers only, so sums never drift. */
export type Money = number;

export const fromQuetzales = (amount: number): Money => Math.round(amount * 100);
export const toQuetzales = (money: Money): number => money / 100;

export function formatMoney(money: Money): string {
  const hasCents = money % 100 !== 0;
  const value = Math.abs(toQuetzales(money)).toLocaleString("en-US", {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${money < 0 ? "-" : ""}Q${value}`;
}
