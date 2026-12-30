const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  course: { type: String, required: true },
});

const Student = mongoose.model('Student', studentSchema, 'students');

async function main() {
  await mongoose.connect('mongodb://localhost:27017/studentDB');
  console.log('Connected to studentDB');

  try {
    const insertedStudents = await Student.insertMany([
      { name: 'Aarav Patel', age: 19, course: 'Computer Science' },
      { name: 'Diya Shah', age: 21, course: 'Data Science' },
      { name: 'Rohan Mehta', age: 22, course: 'Information Technology' },
      { name: 'Isha Desai', age: 20, course: 'Computer Science' },
      { name: 'Kabir Joshi', age: 23, course: 'Data Science' },
    ]);
    console.log('Inserted students:', insertedStudents);

    const studentsOlderThan20 = await Student.find({ age: { $gt: 20 } });
    console.log('Students older than 20:', studentsOlderThan20);

    const updateResult = await Student.updateOne(
      { name: 'Aarav Patel' },
      { $set: { age: 21 } }
    );
    console.log('Age update result:', updateResult);

    const deleteResult = await Student.deleteOne({ name: 'Kabir Joshi' });
    console.log('Delete result:', deleteResult);
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error('Student database operation failed:', error);
  process.exitCode = 1;
});