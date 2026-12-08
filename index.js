require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// კავშირი MongoDB-სთან
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Connected to MongoDB (Backend-Crud)'))
    .catch((err) => console.error('MongoDB error:', err));

// სქემები და მოდელები (კოლექციების სახელები: Users, Tasks, Projects)
const User = mongoose.model('User', new mongoose.Schema({
    name: { type: String, required: true },
    age: { type: Number, required: true },
    position: { type: String, required: true }
}), 'Users');

const Task = mongoose.model('Task', new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    completed: { type: Boolean, default: false }
}), 'Tasks');

const Project = mongoose.model('Project', new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true }
}), 'Projects');

app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});

app.get('/', (req, res) => {
    res.send('ჩემი ბექენდ სერვერი მუშაობს');
});

// --- USERS ---
app.get('/api/users', async (req, res) => {
    try {
        res.status(200).json(await User.find());
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა" });
        res.status(200).json(user);
    } catch (err) {
        res.status(400).json({ message: "არასწორი ID" });
    }
});

app.post('/api/users', async (req, res) => {
    const { name, age, position } = req.body || {};
    if (
        typeof name !== 'string' || name.trim() === '' ||
        typeof age !== 'number' || !Number.isFinite(age) || age < 0 ||
        typeof position !== 'string' || position.trim() === ''
    ) {
        return res.status(400).json({
            message: "name და position უნდა იყოს არაცარიელი ტექსტი, age კი — არაუარყოფითი რიცხვი"
        });
    }
    try {
        const created = await User.create({ name: name.trim(), age, position: position.trim() });
        res.status(201).json(created);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.put('/api/users/:id', async (req, res) => {
    const { name, age, position } = req.body;
    if (!name || age === undefined || !position) {
        return res.status(400).json({ message: "ყველა ველი (name, age, position) სავალდებულოა" });
    }
    try {
        const updated = await User.findByIdAndUpdate(
            req.params.id,
            { name, age, position },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა" });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: "არასწორი ID ან მონაცემი" });
    }
});

app.patch('/api/users/:id', async (req, res) => {
    try {
        const updated = await User.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა" });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: "არასწორი ID ან მონაცემი" });
    }
});

app.delete('/api/users/:id', async (req, res) => {
    try {
        const deleted = await User.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "მომხმარებელი ვერ მოიძებნა" });
        res.status(200).json({ message: "მომხმარებელი წაიშალა", user: deleted });
    } catch (err) {
        res.status(400).json({ message: "არასწორი ID" });
    }
});

// --- TASKS ---
app.get('/api/tasks', async (req, res) => {
    try {
        res.status(200).json(await Task.find());
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/tasks/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: "დავალება ვერ მოიძებნა" });
        res.status(200).json(task);
    } catch (err) {
        res.status(400).json({ message: "არასწორი ID" });
    }
});

app.post('/api/tasks', async (req, res) => {
    const { title, description, completed } = req.body;
    if (!title || !description) {
        return res.status(400).json({ message: "ყველა ველი (title, description) სავალდებულოა" });
    }
    try {
        const created = await Task.create({
            title,
            description,
            completed: completed === true
        });
        res.status(201).json(created);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.put('/api/tasks/:id', async (req, res) => {
    const { title, description, completed } = req.body;
    if (!title || !description || completed === undefined) {
        return res.status(400).json({ message: "ყველა ველი (title, description, completed) სავალდებულოა" });
    }
    try {
        const updated = await Task.findByIdAndUpdate(
            req.params.id,
            { title, description, completed },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: "დავალება ვერ მოიძებნა" });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: "არასწორი ID ან მონაცემი" });
    }
});

app.patch('/api/tasks/:id', async (req, res) => {
    try {
        const updated = await Task.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: "დავალება ვერ მოიძებნა" });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: "არასწორი ID ან მონაცემი" });
    }
});

app.delete('/api/tasks/:id', async (req, res) => {
    try {
        const deleted = await Task.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "დავალება ვერ მოიძებნა" });
        res.status(200).json({ message: "დავალება წაიშალა", task: deleted });
    } catch (err) {
        res.status(400).json({ message: "არასწორი ID" });
    }
});

// --- PROJECTS ---
app.get('/api/projects', async (req, res) => {
    try {
        res.status(200).json(await Project.find());
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/projects/:id', async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ message: "პროექტი ვერ მოიძებნა" });
        res.status(200).json(project);
    } catch (err) {
        res.status(400).json({ message: "არასწორი ID" });
    }
});

app.post('/api/projects', async (req, res) => {
    const { name, description } = req.body;
    if (!name || !description) {
        return res.status(400).json({ message: "ყველა ველი (name, description) სავალდებულოა" });
    }
    try {
        const created = await Project.create({ name, description });
        res.status(201).json(created);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.put('/api/projects/:id', async (req, res) => {
    const { name, description } = req.body;
    if (!name || !description) {
        return res.status(400).json({ message: "ყველა ველი (name, description) სავალდებულოა" });
    }
    try {
        const updated = await Project.findByIdAndUpdate(
            req.params.id,
            { name, description },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: "პროექტი ვერ მოიძებნა" });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: "არასწორი ID ან მონაცემი" });
    }
});

app.patch('/api/projects/:id', async (req, res) => {
    try {
        const updated = await Project.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: "პროექტი ვერ მოიძებნა" });
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ message: "არასწორი ID ან მონაცემი" });
    }
});

app.delete('/api/projects/:id', async (req, res) => {
    try {
        const deleted = await Project.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "პროექტი ვერ მოიძებნა" });
        res.status(200).json({ message: "პროექტი წაიშალა", project: deleted });
    } catch (err) {
        res.status(400).json({ message: "არასწორი ID" });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});