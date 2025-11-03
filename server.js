// backend/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error(err));

// Blog Schema
const blogSchema = new mongoose.Schema({
  title: String,
  content: String,
  author: String,
  createdAt: { type: Date, default: Date.now }
});

const Blog = mongoose.model("Blog", blogSchema);

// Routes
app.get("/api/posts", async (req, res) => {
  const posts = await Blog.find();
  res.json(posts);
});

app.get("/api/posts/:id", async (req, res) => {
  const post = await Blog.findById(req.params.id);
  res.json(post);
});

app.post("/api/posts", async (req, res) => {
  const newPost = new Blog(req.body);
  await newPost.save();
  res.json(newPost);
});

app.put("/api/posts/:id", async (req, res) => {
  const updated = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

app.delete("/api/posts/:id", async (req, res) => {
  await Blog.findByIdAndDelete(req.params.id);
  res.json({ message: "Post deleted" });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
