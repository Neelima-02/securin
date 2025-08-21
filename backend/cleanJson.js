const fs = require("fs");

// Path to your original JSON file
const inputFile = "US_recipes.json";
// Path for the cleaned file
const outputFile = "US_recipes_clean.json";

try {
  // Read file as text
  let raw = fs.readFileSync(inputFile, "utf8");

  // Replace all NaN (word boundary) with null
  raw = raw.replace(/\bNaN\b/g, "null");

  // Write cleaned content to new file
  fs.writeFileSync(outputFile, raw, "utf8");

  console.log("✅ Cleaned JSON saved as:", outputFile);
} catch (err) {
  console.error("❌ Error cleaning JSON:", err.message);
}
