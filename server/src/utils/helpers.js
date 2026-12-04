export function getNightsBetween(checkInDateStr, checkOutDateStr) {
  const d1 = new Date(`${checkInDateStr}T00:00:00Z`);
  const d2 = new Date(`${checkOutDateStr}T00:00:00Z`);
  const diffTime = d2.getTime() - d1.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

export function getDateArray(startDateStr, nightsCount) {
  const dates = [];
  const base = new Date(`${startDateStr}T00:00:00Z`);

  for (let i = 0; i < nightsCount; i++) {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() + i);
    dates.push(d.toISOString().slice(0, 10));
  }

  return dates;
}

export function formatINR(amountPaise) {
  const rupees = Math.round(Number(amountPaise || 0) / 100);
  return `₹${rupees.toLocaleString("en-IN")}`;
}

export function sanitizeString(val) {
  if (typeof val !== "string") return "";
  return val.trim().replace(/[<>]/g, "");
}
