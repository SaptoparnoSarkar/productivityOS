
const month = "2026-12";
const d = new Date(month + "-06");
d.setMonth(d.getMonth() + 1);
const result = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2,"0");
console.log("start:", month, "-> +1 month gives:", result);

console.log("UTC instant:", d.toISOString());
console.log("In Kolkata: ", d.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
console.log("In New York:", d.toLocaleString("en-US", { timeZone: "America/New_York" }));