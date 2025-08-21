const fs = require("fs");

// Path to your JSON file
const filePath = "./US_recipes.json";  // change filename if different

try {
  // Read file as text
  let data = fs.readFileSync(filePath, "utf8");

  // Replace all NaN with null
  let fixed = data.replace(/\bNaN\b/g, "null");

  // Try parsing to check validity
  JSON.parse(fixed);

  // Write back to file
  fs.writeFileSync(filePath, fixed, "utf8");

  console.log("✅ All NaN replaced with null. JSON is now valid!");
} catch (err) {
  console.error("❌ Error fixing JSON:", err.message);
}
