const User = require('../models/User');
const Route = require('../models/Route');

const createDriver = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Check if driver already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Driver already exists' });
    }
    
    // Create new driver
    const driver = new User({ email, password, role: 'driver' });
    await driver.save();
    
    res.status(201).json({
      id: driver._id,
      email: driver.email,
      role: driver.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createRoute = async (req, res) => {
  try {
    const { name } = req.body;
    
    // Create new route
    const route = new Route({ name });
    await route.save();
    
    res.status(201).json(route);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const assignRoute = async (req, res) => {
  try {
    const { routeId } = req.params;
    const { driverId, parentIds } = req.body;
    
    // Find route
    const route = await Route.findById(routeId);
    if (!route) {
      return res.status(404).json({ message: 'Route not found' });
    }
    
    // Assign driver if provided
    if (driverId) {
      const driver = await User.findById(driverId);
      if (!driver || driver.role !== 'driver') {
        return res.status(400).json({ message: 'Invalid driver' });
      }
      
      route.driver = driverId;
      driver.assignedRoute = routeId;
      await driver.save();
    }
    
    // Assign parents if provided
    if (parentIds && Array.isArray(parentIds)) {
      const parents = await User.find({
        _id: { $in: parentIds },
        role: 'parent'
      });
      
      route.parents = parents.map(parent => parent._id);
      
      // Update parent records
      await User.updateMany(
        { _id: { $in: parentIds } },
        { assignedRoute: routeId }
      );
    }
    
    await route.save();
    
    // Populate the response
    const populatedRoute = await Route.findById(routeId)
      .populate('driver', 'email')
      .populate('parents', 'email');
    
    res.json(populatedRoute);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRoutes = async (req, res) => {
  try {
    const routes = await Route.find()
      .populate('driver', 'email')
      .populate('parents', 'email');
    
    res.json(routes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getParents = async (req, res) => {
  try {
    const parents = await User.find({ role: 'parent' }).select('-password');
    
    res.json(parents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createDriver,
  createRoute,
  assignRoute,
  getRoutes,
  getParents
};