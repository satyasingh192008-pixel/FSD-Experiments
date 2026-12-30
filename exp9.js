const express = require('express');
const mongoose = require('mongoose');

const app = express();
const port = process.env.PORT || 5000;
const mongoUri =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/studentDB';

app.use(express.json());

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true, min: 0 },
  course: { type: String, required: true, trim: true },
});

const Student = mongoose.model('Student', studentSchema, 'students');
const studentFields = ['name', 'age', 'course'];

app.post('/students', async (req, res) => {
  const student = await Student.create(req.body);
  res.status(201).json(student);
});

app.get('/students', async (req, res) => {
  const students = await Student.find();
  res.json(students);
});

app.put('/students/:id', async (req, res) => {
  const updates = {};

  for (const field of studentFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      message: 'Provide at least one of name, age, or course to update',
    });
  }

  const student = await Student.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }

  res.json(student);
});

app.delete('/students/:id', async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);

  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }

  res.json({ message: 'Student deleted', student });
});

app.use((error, req, res, next) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: error.message });
  }

  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: 'Invalid student ID or field value' });
  }

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }

  console.error('Student API error:', error);
  res.status(500).json({ message: 'Internal server error' });
});

async function startServer() {
  await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${mongoUri}`);

  app.listen(port, () => {
    console.log(`Student API listening on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start Student API:', error);
  process.exitCode = 1;
});