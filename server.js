// Import packages
const express = require("express");
const { body, validationResult } = require("express-validator");
const app = express();
app.use(express.json());

// Custom Middleware 

// Logging middleware
app.use((req, res, next) => {
  const now = new Date().toISOString();
  console.log(`[${now}] ${req.method} ${req.originalUrl}`);
  if (req.method === "POST" || req.method === "PUT") {
    console.log("Request body:", req.body);
  }
  next();
});

// Sample Data 
let menuItems = [
  {
    id: 1,
    name: "Classic Burger",
    description:
      "Beef patty with lettuce, tomato, and cheese on a sesame seed bun",
    price: 12.99,
    category: "entree",
    ingredients: ["beef", "lettuce", "tomato", "cheese", "bun"],
    available: true,
  },
  {
    id: 2,
    name: "Chicken Caesar Salad",
    description:
      "Grilled chicken breast over romaine lettuce with parmesan and croutons",
    price: 11.5,
    category: "entree",
    ingredients: [
      "chicken",
      "romaine lettuce",
      "parmesan cheese",
      "croutons",
      "caesar dressing",
    ],
    available: true,
  },
  {
    id: 3,
    name: "Mozzarella Sticks",
    description: "Crispy breaded mozzarella served with marinara sauce",
    price: 8.99,
    category: "appetizer",
    ingredients: ["mozzarella cheese", "breadcrumbs", "marinara sauce"],
    available: true,
  },
  {
    id: 4,
    name: "Chocolate Lava Cake",
    description:
      "Warm chocolate cake with molten center, served with vanilla ice cream",
    price: 7.99,
    category: "dessert",
    ingredients: ["chocolate", "flour", "eggs", "butter", "vanilla ice cream"],
    available: true,
  },
  {
    id: 5,
    name: "Fresh Lemonade",
    description: "House-made lemonade with fresh lemons and mint",
    price: 3.99,
    category: "beverage",
    ingredients: ["lemons", "sugar", "water", "mint"],
    available: true,
  },
  {
    id: 6,
    name: "Fish and Chips",
    description: "Beer-battered cod with seasoned fries and coleslaw",
    price: 14.99,
    category: "entree",
    ingredients: ["cod", "beer batter", "potatoes", "coleslaw", "tartar sauce"],
    available: false,
  },
];

// Validation Middleware 
const validateMenuItem = [
  body("name").isString().isLength({ min: 3 }).withMessage("Name must be at least 3 characters."),
  body("description").isString().isLength({ min: 10 }).withMessage("Description must be at least 10 characters."),
  body("price").isFloat({ gt: 0 }).withMessage("Price must be greater than 0."),
  body("category").isIn(["appetizer", "entree", "dessert", "beverage"]).withMessage("Invalid category."),
  body("ingredients").isArray({ min: 1 }).withMessage("Ingredients must be a non-empty array."),
  body("available").optional().isBoolean().withMessage("Available must be true or false."),
];

// Routes 

// GET all
app.get("/api/menu", (req, res) => {
  res.status(200).json(menuItems);
});

// GET by ID
app.get("/api/menu/:id", (req, res) => {
  const item = menuItems.find((m) => m.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({ message: "Menu item not found" });
  res.status(200).json(item);
});

// POST new
app.post("/api/menu", validateMenuItem, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const newItem = {
    id: menuItems.length + 1,
    ...req.body,
    available: req.body.available ?? true,
  };
  menuItems.push(newItem);
  res.status(201).json(newItem);
});

// PUT update
app.put("/api/menu/:id", validateMenuItem, (req, res) => {
  const item = menuItems.find((m) => m.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({ message: "Menu item not found" });

  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  Object.assign(item, req.body);
  res.status(200).json(item);
});

// DELETE item
app.delete("/api/menu/:id", (req, res) => {
  const index = menuItems.findIndex((m) => m.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Menu item not found" });

  const deleted = menuItems.splice(index, 1);
  res.status(200).json(deleted[0]);
});

// Server Setup 
const PORT = 3000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
