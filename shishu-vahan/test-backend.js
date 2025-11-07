const mongoose = require('mongoose');

// Test database connection and models
async function testBackend() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/shishuvahan_test', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');
    
    // Define schemas
    const userSchema = new mongoose.Schema({
      email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
      },
      password: {
        type: String,
        required: true,
        minlength: 6
      },
      role: {
        type: String,
        enum: ['parent', 'driver', 'admin'],
        required: true
      },
      assignedRoute: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Route',
        default: null
      }
    }, {
      timestamps: true
    });
    
    const routeSchema = new mongoose.Schema({
      name: {
        type: String,
        required: true,
        trim: true
      },
      driver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
      },
      parents: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }]
    }, {
      timestamps: true
    });
    
    const User = mongoose.model('User', userSchema);
    const Route = mongoose.model('Route', routeSchema);
    
    // Clear existing data
    await User.deleteMany({});
    await Route.deleteMany({});
    
    console.log('Cleared existing data');
    
    // Create test users
    const parent = new User({
      email: 'parent@test.com',
      password: 'password123',
      role: 'parent'
    });
    
    const driver = new User({
      email: 'driver@test.com',
      password: 'password123',
      role: 'driver'
    });
    
    const admin = new User({
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin'
    });
    
    await parent.save();
    await driver.save();
    await admin.save();
    
    console.log('Created test users');
    
    // Create test route
    const route = new Route({
      name: 'Test Route'
    });
    
    await route.save();
    
    console.log('Created test route');
    
    // Assign driver to route
    route.driver = driver._id;
    await route.save();
    
    // Assign parent to route
    route.parents.push(parent._id);
    await route.save();
    
    console.log('Assigned driver and parent to route');
    
    // Verify relationships
    const populatedRoute = await Route.findById(route._id)
      .populate('driver', 'email')
      .populate('parents', 'email');
    
    console.log('Populated route:', populatedRoute);
    
    console.log('All tests passed!');
    
    // Close connection
    await mongoose.connection.close();
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}

testBackend();