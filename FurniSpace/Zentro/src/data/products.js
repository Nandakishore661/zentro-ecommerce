
const productData = [
  {
    category: "Electronics",
    items: [
      "Wireless Headphones", "Bluetooth Speaker", "Smartphone",
      "Laptop", "Tablet", "Smart TV", "Gaming Console",
      "Wireless Mouse", "Mechanical Keyboard", "Power Bank"
    ],
    variants: ["Premium", "Classic", "Ultra", "Pro", "Essential"],
    images: [
      "photo-1505740420928-5e560c06d30e",
      "photo-1608043152269-423dbba4e7e1",
      "photo-1511707171634-5f897ff02aa9",
      "photo-1496181133206-80ce9b88a853",
      "photo-1544244015-0df4b3ffc6b0",
      "photo-1593359677879-a4bb92f829d1",
      "photo-1486401899868-0e435ed85128",
      "photo-1527864550417-7fd91fc51a46",
      "photo-1587829741301-dc798b83add3",
      "photo-1609091839311-d5365f9ff1c5"
    ],
    basePrice: 999
  },
  {
    category: "Fashion",
    items: [
      "Casual Shirt", "Cotton T-Shirt", "Denim Jacket",
      "Formal Blazer", "Summer Dress", "Casual Jeans",
      "Hoodie", "Traditional Kurta", "Linen Shirt", "Winter Jacket"
    ],
    variants: ["Modern", "Urban", "Premium", "Classic", "Essential"],
    images: [
      "photo-1596755094514-f87e34085b2c",
      "photo-1521572163474-6864f9cf17ab",
      "photo-1543076447-215ad9ba6923",
      "photo-1591047139829-d91aecb6caea",
      "photo-1515372039744-b8f02a3ae446",
      "photo-1542272604-787c3835535d",
      "photo-1556821840-3a63f95609a7",
      "photo-1583391733956-6c78276477e9",
      "photo-1603252110481-7ba873bf42ab",
      "photo-1539109136881-3be0616acf4b"
    ],
    basePrice: 599
  },
  {
    category: "Footwear",
    items: [
      "Running Shoes", "Casual Sneakers", "Leather Shoes",
      "Sports Shoes", "Walking Shoes", "Canvas Shoes",
      "Formal Shoes", "Training Shoes", "Slip-On Shoes", "High Top Sneakers"
    ],
    variants: ["Active", "Flex", "Urban", "Classic", "Comfort"],
    images: [
      "photo-1542291026-7eec264c27ff",
      "photo-1495555961986-6d4c1ecb7be3",
      "photo-1614252235316-8c857d38b5f4",
      "photo-1460353581641-37baddab0fa2",
      "photo-1543163521-1bf539c55dd2",
      "photo-1525966222134-fcfa99b8ae77",
      "photo-1539185441755-769473a23570",
      "photo-1600185365483-26d7a4cc7519",
      "photo-1542291026-7eec264c27ff",
      "photo-1460353581641-37baddab0fa2"
    ],
    basePrice: 899
  },
  {
    category: "Watches",
    items: [
      "Analog Watch", "Digital Watch", "Smart Watch",
      "Leather Strap Watch", "Sports Watch", "Chronograph Watch",
      "Minimal Watch", "Stainless Steel Watch", "Classic Watch", "Fitness Watch"
    ],
    variants: ["Signature", "Elite", "Prime", "Classic", "Pro"],
    images: [
      "photo-1523275335684-37898b6baf30",
      "photo-1508685096489-7aacd43bd3b1",
      "photo-1524805444758-089113d48a6d",
      "photo-1434056886845-dac89ffe9b56",
      "photo-1523170335258-f5ed11844a49",
      "photo-1523275335684-37898b6baf30",
      "photo-1508685096489-7aacd43bd3b1",
      "photo-1524805444758-089113d48a6d",
      "photo-1434056886845-dac89ffe9b56",
      "photo-1523170335258-f5ed11844a49"
    ],
    basePrice: 1299
  },
  {
    category: "Home & Living",
    items: [
      "Modern Table Lamp", "Decorative Vase", "Wall Clock",
      "Cushion Set", "Floor Lamp", "Storage Organizer",
      "Indoor Plant Pot", "Wall Art", "Bedside Table", "Decorative Mirror"
    ],
    variants: ["Contemporary", "Minimal", "Elegant", "Modern", "Classic"],
    images: [
      "photo-1507473885765-e6ed057f782c",
      "photo-1578500494198-246f612d3b3d",
      "photo-1563861826100-9cb868fdbe1c",
      "photo-1584100936595-c0654b55a2e2",
      "photo-1600210492486-724fe5c67fb0",
      "photo-1594620302200-9a762244a156",
      "photo-1485955900006-10f4d324d411",
      "photo-1579783902614-a3fb3927b6a5",
      "photo-1499933374294-4584851497cc",
      "photo-1618221195710-dd6b41faaea6"
    ],
    basePrice: 499
  },
  {
    category: "Beauty & Personal Care",
    items: [
      "Face Moisturizer", "Skin Care Kit", "Hair Dryer",
      "Face Cleanser", "Body Lotion", "Hair Serum",
      "Beauty Brush Set", "Sunscreen", "Face Mask", "Perfume"
    ],
    variants: ["Glow", "Daily", "Pure", "Radiance", "Essential"],
    images: [
      "photo-1608248543803-ba4f8c70ae0b",
      "photo-1556229010-6c3f2c9ca5f8",
      "photo-1522335789203-aabd1fc54bc9",
      "photo-1556228720-195a672e8a03",
      "photo-1601049541289-9b1b7bbbfe19",
      "photo-1608571423902-eed4a5ad8108",
      "photo-1596462502278-27bfdc403348",
      "photo-1571781926291-c477ebfd024b",
      "photo-1570172619644-dfd03ed5d881",
      "photo-1594035910387-fea47794261f"
    ],
    basePrice: 299
  },
  {
    category: "Accessories",
    items: [
      "Sunglasses", "Leather Wallet", "Fashion Belt",
      "Silver Bracelet", "Pendant Necklace", "Fashion Ring",
      "Cap", "Scarf", "Keychain", "Minimal Earrings"
    ],
    variants: ["Signature", "Urban", "Premium", "Elegant", "Everyday"],
    images: [
      "photo-1511499767150-a48a237f0083",
      "photo-1627123424574-724758594e93",
      "photo-1624222247344-550fb8e50c88",
      "photo-1611652022419-a9419f74343d",
      "photo-1617038220319-276d3cfab638",
      "photo-1605100804763-247f67b3557e",
      "photo-1521369909029-2afed882baee",
      "photo-1601924994987-69e26d50dc26",
      "photo-1535632066927-ab7c9ab60908",
      "photo-1523170335258-f5ed11844a49"
    ],
    basePrice: 199
  },
  {
    category: "Sports & Fitness",
    items: [
      "Yoga Mat", "Dumbbell Set", "Resistance Bands",
      "Fitness Gloves", "Skipping Rope", "Gym Bag",
      "Water Bottle", "Exercise Ball", "Sports Jersey", "Fitness Tracker"
    ],
    variants: ["Active", "Power", "Pro", "Flex", "Performance"],
    images: [
      "photo-1603988363607-e1e4a66962c5",
      "photo-1583454110551-21f2fa2afe61",
      "photo-1598289431512-b97b0917affc",
      "photo-1517836357463-d25dfeac3438",
      "photo-1434596922112-19c563067271",
      "photo-1571019613454-1cb2f99b2d8f",
      "photo-1602143407151-7111542de6e8",
      "photo-1593079831268-3381b0db4a77",
      "photo-1574629810360-7efbbe195018",
      "photo-1557935728-e6d1eaabe558"
    ],
    basePrice: 399
  },
  {
    category: "Bags & Backpacks",
    items: [
      "Travel Backpack", "Laptop Backpack", "Leather Handbag",
      "Casual Shoulder Bag", "Duffel Bag", "Sling Bag",
      "Office Bag", "Tote Bag", "Weekend Bag", "Crossbody Bag"
    ],
    variants: ["Voyager", "Urban", "Classic", "Explorer", "Essential"],
    images: [
      "photo-1553062407-98eeb64c6a62",
      "photo-1622560480654-d96214fdc887",
      "photo-1584917865442-de89df76afd3",
      "photo-1548036328-c9fa89d128fa",
      "photo-1551232864-3f0890e580d9",
      "photo-1590874103328-eac38a683ce7",
      "photo-1553062407-98eeb64c6a62",
      "photo-1591561954557-26941169b49e",
      "photo-1548036328-c9fa89d128fa",
      "photo-1584917865442-de89df76afd3"
    ],
    basePrice: 699
  },
  {
    category: "Kitchen & Appliances",
    items: [
      "Electric Kettle", "Coffee Maker", "Mixer Grinder",
      "Air Fryer", "Toaster", "Hand Blender",
      "Rice Cooker", "Juicer", "Induction Cooktop", "Sandwich Maker"
    ],
    variants: ["Smart", "Home", "Compact", "Premium", "Essential"],
    images: [
      "photo-1594213114663-d94db9b1716e",
      "photo-1495474472287-4d71bcdd2085",
      "photo-1570222094114-d054a817e56b",
      "photo-1626082927389-6cd097cdc6ec",
      "photo-1585664811087-47f65abbad64",
      "photo-1585515656973-4c7f3b7f4f4d",
      "photo-1517673132405-a56a62b18caf",
      "photo-1600271886742-f049cd451bba",
      "photo-1556911220-bff31c812dba",
      "photo-1520201163981-8cc95007dd2a"
    ],
    basePrice: 799
  }
];

// Generate 500 products
const products = [];

productData.forEach((category, categoryIndex) => {
  category.items.forEach((item, itemIndex) => {
    category.variants.forEach((variant, variantIndex) => {
      const productNumber = itemIndex * 5 + variantIndex + 1;

      const price =
        category.basePrice +
        itemIndex * 175 +
        variantIndex * 125;

      // Search image using the actual product name
      const imageKeyword = encodeURIComponent(item.toLowerCase());

      // Give every product a unique lock number
      const uniqueImageNumber =
        categoryIndex * 50 + productNumber;

      const imageUrl =
        `https://loremflickr.com/800/800/${imageKeyword}?lock=${uniqueImageNumber}`;

      products.push({
        id: `${categoryIndex + 1}-${productNumber}`,
        sku: `ZNT-${categoryIndex + 1}-${String(productNumber).padStart(3, "0")}`,
        name: `${variant} ${item}`,
        category: category.category,
        price,
        oldPrice: Math.round(price * 1.25),
        description: `Discover the ${variant.toLowerCase()} ${item.toLowerCase()} from Zentro. Designed for everyday use with a focus on quality, comfort and style.`,
        image: imageUrl,
        inStock: true,
        stock: 10 + ((productNumber * 7) % 40),
        featured: productNumber <= 4
      });
    });
  });
});

// Get all products
export const getAllProducts = () => products;

// Get products by category
export const getProductsByCategory = (categoryName) =>
  products.filter(
    (product) =>
      product.category.toLowerCase() === categoryName.toLowerCase()
  );

// Get product by ID
export const getProductById = (id) =>
  products.find((product) => product.id === String(id));

// Get featured products
export const getFeaturedProducts = () =>
  products.filter((product) => product.featured);

// Get categories
export const getProductCategories = () =>
  productData.map((category) => category.category);

// Default export
export default products;
