export const peso = (n: number) =>
  "₱" + n.toLocaleString("en-PH", { maximumFractionDigits: 2 });

export const percent = (num: number, den: number) => {
  if (!den) return "0%";
  const p = (num / den) * 100;
  return `${p.toFixed(1)}%`;
};

export const signColor = (n: number) => (n >= 0 ? "#16A34A" : "#DC2626");
