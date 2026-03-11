var express = require('express');
var router = express.Router();
let userModel = require('../schemas/users');

// GET all users
router.get('/', async function (req, res, next) {
  try {
    let dataUsers = await userModel.find({
      isDeleted: false
    }).populate('role');
    res.send(dataUsers);
  } catch (error) {
    res.status(500).send({
      message: "Error retrieving users",
      error: error.message
    });
  }
});

// GET user by ID
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findById(id).populate('role');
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

// CREATE new user
router.post('/', async function (req, res, next) {
  try {
    let newUser = new userModel({
      username: req.body.username,
      password: req.body.password,
      email: req.body.email,
      fullName: req.body.fullName,
      avatarUrl: req.body.avatarUrl,
      status: req.body.status,
      role: req.body.role,
      loginCount: req.body.loginCount
    });
    await newUser.save();
    res.send(newUser);
  } catch (error) {
    res.status(400).send({
      message: "Error creating user",
      error: error.message
    });
  }
});

// UPDATE user by ID
router.put('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findById(id);
    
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
      message: "Error updating user",
      error: error.message
    });
  }
});

// DELETE (soft delete) user by ID
router.delete('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await userModel.findById(id);
    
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
      message: "Error deleting user",
      error: error.message
    });
  }
});

// POST /enable - Enable user account
router.post('/enable', async function (req, res, next) {
  try {
    let { email, username } = req.body;
    
    if (!email || !username) {
      res.status(400).send({
        message: "Email and username are required"
      });
      return;
    }
    
    let user = await userModel.findOne({
      email: email,
      username: username,
      isDeleted: false
    });
    
    if (!user) {
      res.status(404).send({
        message: "User not found or information incorrect"
      });
    } else {
      user.status = true;
      await user.save();
      res.send({
        message: "User enabled successfully",
        user: user
      });
    }
  } catch (error) {
    res.status(500).send({
      message: "Error enabling user",
      error: error.message
    });
  }
});

// POST /disable - Disable user account
router.post('/disable', async function (req, res, next) {
  try {
    let { email, username } = req.body;
    
    if (!email || !username) {
      res.status(400).send({
        message: "Email and username are required"
      });
      return;
    }
    
    let user = await userModel.findOne({
      email: email,
      username: username,
      isDeleted: false
    });
    
    if (!user) {
      res.status(404).send({
        message: "User not found or information incorrect"
      });
    } else {
      user.status = false;
      await user.save();
      res.send({
        message: "User disabled successfully",
        user: user
      });
    }
  } catch (error) {
    res.status(500).send({
      message: "Error disabling user",
      error: error.message
    });
  }
});

module.exports = router;
