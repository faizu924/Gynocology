const maleSurnameNames = new Set([
  "arjun", "karthik", "Kavitha Karthik", "Rithika Rahul", "Sowmya Raj",
  "pranav", "rohan", "vijay", "ajay", "Monisha Suresh",
  "Priyanka Kumar", "kumar", "krishnan", "raj", "ravi",
  "ashwin", "vignesh", "prakash", "wilson", "ramesh", "ahmed", "krishna", "rajesh", "mohan", "anand", "vAnanya", "hari", "ganesh", "sanjay"
]);

const femaleSurnameMap = {
  emila: "Arjun",
  nandhana: "Karthik",
  priya: "Rithika Rahul",
  divya: "Sowmya Raj",
  meena: "Monisha Suresh",
  anitha: "Pranav",
  kavya: "Vijay",
  sneha: "Rohan"
};

export function formatPatientName(name, gender) {
  const original = String(name || "").trim();
  if (!original || String(gender || "").toLowerCase() !== "female") {
    return original;
  }

  const parts = original.split(/\s+/);
  const firstName = parts[0];
  const lastName = parts[parts.length - 1];

  if (parts.length > 1 && maleSurnameNames.has(lastName.toLowerCase())) {
    return original;
  }

  const replacement = femaleSurnameMap[firstName.toLowerCase()] || "Arjun";

  if (parts.length === 1) {
    return `${firstName} ${replacement}`;
  }

  return `${parts.slice(0, -1).join(" ")} ${replacement}`;
}


