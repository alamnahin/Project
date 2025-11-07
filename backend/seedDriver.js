const mongoose = require('mongoose');
const User = require('./models/User'); // Adjust path if your User.js is elsewhere
require('dotenv').config(); 

const MONGO_URI = process.env.MONGO_URI;
const DRIVER_EMAIL = 'driver@shishu.com';
const DRIVER_PASSWORD = 'driver123'; // This is 7 characters, so it's valid

const seedDriver = async () => {
  try {
    // 1. Connect to the database
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB Connected...');

    // 2. Check if driver already exists
    const driverExists = await User.findOne({ email: DRIVER_EMAIL });

    if (driverExists) {
      console.log('Driver user already exists. Deleting it for a clean seed...');
      await User.deleteOne({ email: DRIVER_EMAIL });
      console.log('Old driver deleted.');
    }

    // 3. Create the new driver user
    //    We pass the PLAIN TEXT password. The 'pre-save' hook in User.js
    //    will automatically handle the hashing.
    const driverUser = new User({
      email: DRIVER_EMAIL,
      password: DRIVER_PASSWORD, // Pass the plain text
      role: 'driver', // This is the key difference
    });

    // 4. Save the user (this will trigger the pre-save hook)
    await driverUser.save();

    console.log('✅ Driver user successfully created!');
    console.log(`   Email: ${DRIVER_EMAIL}`);
    console.log(`   Password: ${DRIVER_PASSWORD} (You will use this in the mobile app)`);

    process.exit();

  } catch (err) {
    // This will now catch validation errors (like minlength)
    console.error('❌ SEED SCRIPT FAILED:', err.message);
    process.exit(1);
  }
};

seedDriver();