var express = require('express');
var router = express.Router();
let roleModel = require('../schemas/roles');
let userModel = require('../schemas/users');

// GET all roles
router.get('/', async function (req, res, next) {
  try {
    let dataRoles = await roleModel.find({
      isDeleted: false
    });
    res.send(dataRoles);
  } catch (error) {
    res.status(500).send({
      message: "Error retrieving roles",
      error: error.message
    });
  }
});

// GET role by ID
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findById(id);
    if (!result || result.isDeleted) {
      res.status(404).send({
        message: "ID NOT FOUND"
      });
    } else {
      res.send(result);
    }
  } catch (error) {
    res.status(404).send({
      message: "ID NOT FOUND"
    });
  }
});

// GET all users with specific role ID
router.get('/:id/users', async function (req, res, next) {
  try {
    let id = req.params.id;
    
    // Check if role exists
    let roleExists = await roleModel.findById(id);
    if (!roleExists || roleExists.isDeleted) {
      res.status(404).send({
        message: "Role ID NOT FOUND"
      });
      return;
    }
    
    // Get all users with this role
    let users = await userModel.find({
      role: id,
      isDeleted: false
    }).populate('role');
    
    res.send(users);
  } catch (error) {
    res.status(404).send({
      message: "Error retrieving users",
      error: error.message
    });
  }
});

// CREATE new role
router.post('/', async function (req, res, next) {
  try {
    let newRole = new roleModel({
      name: req.body.name,
      description: req.body.description
    });
    await newRole.save();
    res.send(newRole);
  } catch (error) {
    res.status(400).send({
      message: "Error creating role",
      error: error.message
    });
  }
});

// UPDATE role by ID
router.put('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findById(id);
    
    if (!result || result.isDeleted) {
      res.status(404).send({
        message: "ID NOT FOUND"
      });
    } else {
      let keys = Object.keys(req.body);
      for (const key of keys) {
        result[key] = req.body[key];
      }
      await result.save();
      res.send(result);
    }
  } catch (error) {
    res.status(400).send({
      message: "Error updating role",
      error: error.message
    });
  }
});

// DELETE (soft delete) role by ID
router.delete('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await roleModel.findById(id);
    
    if (!result || result.isDeleted) {
      res.status(404).send({
        message: "ID NOT FOUND"
      });
    } else {
      result.isDeleted = true;
      await result.save();
      res.send(result);
    }
  } catch (error) {
    res.status(404).send({
      message: "Error deleting role",
      error: error.message
    });
  }
});

module.exports = router;
