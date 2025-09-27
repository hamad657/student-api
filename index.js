// import express from 'express'

// const app = express();
// app.get('/users',(req,res)=>{
//     console.log("get request");
//     res.json("hello from server")
// });
// app.listen('4000', ()=>{
//     console.log("server is running at post 4000")
// })

// server.js
import express from "express";

const app = express();
app.use(express.json()); // for parsing JSON request body

// In-memory students data
let students = [
  { id: 1, name: "Ali Khan", email: "ali@example.com", age: 20 },
  { id: 2, name: "Sara Ahmed", email: "sara@example.com", age: 22 },
];

let nextId = students.length ? Math.max(...students.map(s => s.id)) + 1 : 1;

// ✅ Root route (browser friendly)
app.get("/", (req, res) => {
  res.send("✅ Student API is running! Try /students");
});

// Validation function
function validateStudent(data, partial = false) {
  const errors = [];

  if (!partial || data.name !== undefined) {
    if (typeof data.name !== "string" || !data.name.trim()) {
      errors.push("Name should not be empty.");
    }
  }

  if (!partial || data.email !== undefined) {
    if (typeof data.email !== "string" || !data.email.includes("@")) {
      errors.push('Email must include "@".');
    }
  }

  if (!partial || data.age !== undefined) {
    const ageNum = Number(data.age);
    if (!Number.isFinite(ageNum) || ageNum <= 0) {
      errors.push("Age must be greater than 0.");
    }
  }

  return errors;
}

// GET /students (with optional search query)
app.get("/students", (req, res) => {
  const { search } = req.query;
  let result = students;
  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter(s => s.name.toLowerCase().includes(q));
  }
  res.json(result);
});

// GET /students/:id
app.get("/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const student = students.find(s => s.id === id);
  if (!student) return res.status(404).json({ error: "Student not found" });
  res.json(student);
});

// POST /students
app.post("/students", (req, res) => {
  const errors = validateStudent(req.body, false);
  if (errors.length) return res.status(400).json({ errors });

  const { name, email, age } = req.body;
  const newStudent = { id: nextId++, name: name.trim(), email: email.trim(), age: Number(age) };
  students.push(newStudent);
  res.status(201).json(newStudent);
});

// PUT /students/:id
app.put("/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const idx = students.findIndex(s => s.id === id);
  if (idx === -1) return res.status(404).json({ error: "Student not found" });

  const errors = validateStudent(req.body, false);
  if (errors.length) return res.status(400).json({ errors });

  const { name, email, age } = req.body;
  const updated = { id, name: name.trim(), email: email.trim(), age: Number(age) };
  students[idx] = updated;
  res.json(updated);
});

// DELETE /students/:id
app.delete("/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const idx = students.findIndex(s => s.id === id);
  if (idx === -1) return res.status(404).json({ error: "Student not found" });

  const removed = students.splice(idx, 1)[0];
  res.json({ message: "Student deleted", student: removed });
});

// 404 handler (for undefined routes)
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// ✅ Server port 4000
const PORT = 4000;
app.listen(PORT, () => console.log(`🚀 Student API running at http://localhost:${PORT}`));
