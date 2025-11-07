const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/auth');
const {
  createDriver,
  createRoute,
  assignRoute,
  getRoutes,
  getParents
} = require('../controllers/adminController');

// Apply authentication middleware to all routes
router.use(auth);
router.use(adminAuth);

// Driver routes
router.post('/drivers', createDriver);

// Route routes
router.post('/routes', createRoute);
router.put('/routes/:routeId/assign', assignRoute);
router.get('/routes', getRoutes);

// Parent routes
router.get('/parents', getParents);

module.exports = router;