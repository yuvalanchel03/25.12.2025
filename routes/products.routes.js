const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const productsPath = path.join(__dirname, "..", "data", "products.js");
const adminsPath = path.join(__dirname, "..", "data", "admins.js");

function readProducts() {
  const data = fs.readFileSync(productsPath, "utf-8");
  return data ? JSON.parse(data) : [];
}

function saveProducts(products) {
  fs.writeFileSync(productsPath, JSON.stringify(products, null, 2));
}

function isAdmin(req) {
  const { username, password } = req.query;
  if (!username || !password) return false;

  const data = fs.readFileSync(adminsPath, "utf-8");
  const admins = data ? JSON.parse(data) : [];

  return admins.some(a => a.username === String(username) && a.password === String(password));
}


router.get("/", (req, res) => {
  const products = readProducts();
  res.json(products);
});

router.get("/:id", (req, res) => {
  const products = readProducts();
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});


router.post("/", (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin auth failed" });

  const { id, name, price, quantity, category } = req.body;

  if (!id || !name || price === undefined || quantity === undefined || !category) {
    return res.status(400).json({ error: "Missing fields: id, name, price, quantity, category" });
  }

  const products = readProducts();
  if (products.find(p => p.id === String(id))) {
    return res.status(409).json({ error: "Product id already exists" });
  }

  const newProduct = {
    id: String(id),
    name: String(name),
    price: Number(price),
    quantity: Number(quantity),
    category: String(category)
  };

  products.push(newProduct);
  saveProducts(products);

  res.status(201).json(newProduct);
});


router.put("/:id", (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin auth failed" });

  const products = readProducts();
  const index = products.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Product not found" });

  products[index] = { ...products[index], ...req.body };
  products[index].id = products[index].id;

  if (products[index].price !== undefined) products[index].price = Number(products[index].price);
  if (products[index].quantity !== undefined) products[index].quantity = Number(products[index].quantity);

  saveProducts(products);
  res.json(products[index]);
});

router.delete("/:id", (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Admin auth failed" });

  const products = readProducts();
  const index = products.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Product not found" });

  const deleted = products.splice(index, 1)[0];
  saveProducts(products);

  res.json({ message: "Product deleted", deleted });
});

module.exports = router;
