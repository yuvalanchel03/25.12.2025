const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const filePath = path.join(__dirname, "..", "data", "admins.js");

function readAdmins() {
  const data = fs.readFileSync(filePath, "utf-8");
  return data ? JSON.parse(data) : [];
}

function saveAdmins(admins) {
  fs.writeFileSync(filePath, JSON.stringify(admins, null, 2));
}


router.get("/", (req, res) => {
  const admins = readAdmins();
  res.json(admins);
});


router.get("/:id", (req, res) => {
  const admins = readAdmins();
  const admin = admins.find(a => a.id === req.params.id);
  if (!admin) return res.status(404).json({ error: "Admin not found" });
  res.json(admin);
});


router.post("/", (req, res) => {
  const { id, name, username, password } = req.body;

  if (!id || !name || !username || !password) {
    return res.status(400).json({ error: "Missing fields: id, name, username, password" });
  }

  const admins = readAdmins();

  if (admins.find(a => a.id === String(id))) {
    return res.status(409).json({ error: "Admin id already exists" });
  }
  if (admins.find(a => a.username === String(username))) {
    return res.status(409).json({ error: "Username already exists" });
  }

  const newAdmin = {
    id: String(id),
    name: String(name),
    username: String(username),
    password: String(password)
  };

  admins.push(newAdmin);
  saveAdmins(admins);

  res.status(201).json(newAdmin);
});


router.put("/:id", (req, res) => {
  const admins = readAdmins();
  const index = admins.findIndex(a => a.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Admin not found" });


  admins[index] = { ...admins[index], ...req.body };
  admins[index].id = admins[index].id; 


  if (admins[index].username !== undefined) admins[index].username = String(admins[index].username);
  if (admins[index].password !== undefined) admins[index].password = String(admins[index].password);
  if (admins[index].name !== undefined) admins[index].name = String(admins[index].name);

  saveAdmins(admins);
  res.json(admins[index]);
});


router.delete("/:id", (req, res) => {
  const admins = readAdmins();
  const index = admins.findIndex(a => a.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Admin not found" });

  const deleted = admins.splice(index, 1)[0];
  saveAdmins(admins);

  res.json({ message: "Admin deleted", deleted });
});

module.exports = router;
