
import { API_ROOT_URL } from "../utils/constants";

const API_BASE_URL = `${API_ROOT_URL}/api`;

function normalizeProduct(product) {
  return {
    ...product,
    price: Number(product.price),
    oldPrice:
      product.old_price === null || product.old_price === ""
        ? null
        : Number(product.old_price),
    inStock: product.in_stock,
    image: product.image,
  };
}

async function apiRequest(endpoint) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);

  if (!response.ok) {
    throw new Error(
      `API request failed: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

export async function getProducts({
  page = 1,
  search = "",
  category = "",
  featured = false,
  ordering = "",
  pageSize = 12,
  maxPrice = 100000,
} = {}) {
  const params = new URLSearchParams();

  params.set("page", page);
  params.set("page_size", pageSize);
  params.set("max_price", maxPrice);

  if (search.trim()) params.set("search", search.trim());
  if (category && category !== "All") {
    params.set("category", category);
  }
  if (featured) params.set("featured", "true");
  if (ordering) params.set("ordering", ordering);

  const data = await apiRequest(`/products/?${params.toString()}`);

  return {
    ...data,
    results: data.results.map(normalizeProduct),
  };
}

export async function getProductById(id) {
  const product = await apiRequest(`/products/${id}/`);
  return normalizeProduct(product);
}


export async function getCategories() {
  const firstPage = await getProducts({
    page: 1,
    pageSize: 100,
  });

  const allProducts = [...firstPage.results];
  const totalPages = Math.ceil(firstPage.count / 100);

  for (let page = 2; page <= totalPages; page++) {
    const response = await getProducts({
      page,
      pageSize: 100,
    });

    allProducts.push(...response.results);
  }

  return [
    ...new Set(allProducts.map((product) => product.category)),
  ];
}


export async function getFeaturedProducts() {
  const response = await getProducts({
    page: 1,
    featured: true,
    pageSize: 8,
  });

  return response.results;
}
