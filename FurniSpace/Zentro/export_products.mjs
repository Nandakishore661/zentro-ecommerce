
import products from "./src/data/products.js";
import { writeFileSync } from "node:fs";

if (!Array.isArray(products) || products.length === 0) {
  throw new Error("No products found in src/data/products.js");
}

writeFileSync(
  "./backend/products_data.json",
  JSON.stringify(products, null, 2),
  "utf8"
);

console.log(`Successfully exported ${products.length} products.`);
