const CategoryModel = require('../models/categoryModel');

// Public: guests/users/organizers all need this list to browse/filter events.
async function list(req, res) {
  try {
    const categories = await CategoryModel.findAll();
    res.json({ categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch categories.' });
  }
}

async function getOne(req, res) {
  try {
    const category = await CategoryModel.findById(req.params.id);
    if (!category) return res.status(404).json({ error: 'Category not found.' });
    res.json({ category });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch category.' });
  }
}

// Admin-only from here down.
async function create(req, res) {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'name is required.' });
    }
    const category = await CategoryModel.create({ name, description });
    res.status(201).json({ category });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A category with this name already exists.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to create category.' });
  }
}

async function update(req, res) {
  try {
    const existing = await CategoryModel.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Category not found.' });

    const { name, description } = req.body;
    const category = await CategoryModel.update(req.params.id, { name, description });
    res.json({ category });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'A category with this name already exists.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to update category.' });
  }
}

async function remove(req, res) {
  try {
    const existing = await CategoryModel.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Category not found.' });

    await CategoryModel.delete(req.params.id);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete category.' });
  }
}

module.exports = { list, getOne, create, update, remove };
