
import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import "./index.css";

import products from "./data/products";

// Product catalog verification
console.log("================================");
console.log("ZENTRO PRODUCT CATALOG");
console.log("================================");

console.log("Total Products:", products.length);

console.log(
  "Category Count:",
  products.reduce((counts, product) => {
    counts[product.category] =
      (counts[product.category] || 0) + 1;

    return counts;
  }, {})
);

console.log("First Product:", products[0]);

console.log("Last Product:", products[products.length - 1]);

console.log("Featured Products:", products.filter(
  (product) => product.featured
).length);

console.log("================================");

// Render React application
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
