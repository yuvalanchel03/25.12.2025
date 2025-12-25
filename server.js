const express = require("express");
const fs = require("fs");
const path = require("path");

const productsRoutes = require("./routes/products.routes");
const adminsRoutes = require("./routes/admins-routes");

const app = express();
const PORT = 3000;

app.use(express.json());

app.use((req, res, next) => {
  const adminsPath = path.join(__dirname, "data", "admins.js");
  const productsPath = path.join(__dirname, "data", "products.js");

  if (!fs.existsSync(adminsPath)) fs.writeFileSync(adminsPath, "[]");
  if (!fs.existsSync(productsPath)) fs.writeFileSync(productsPath, "[]");

  next();
});


app.use("/admins", adminsRoutes);
app.use("/products", productsRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
