const mongoose = require('mongoose');
const User = require('./models/User'); // Adjust path if your User.js is elsewhere
require('dotenv').config(); 

const MONGO_URI = process.env.MONGO_URI;
const ADMIN_EMAIL = 'admin@admin.com';
const ADMIN_PASSWORD = 'admin123'; // The plain text password

const seedAdmin = async () => {
  try {
    // 1. Connect to the database
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB Connected...');

    // 2. Check if admin already exists
    const adminExists = await User.findOne({ email: ADMIN_EMAIL });

    if (adminExists) {
      console.log('Admin user already exists. Deleting it for a clean seed...');
      await User.deleteOne({ email: ADMIN_EMAIL });
      console.log('Old user deleted.');
    }

    // 3. Create the new admin user
    //    We pass the PLAIN TEXT password. The 'pre-save' hook in User.js
    //    will automatically handle the hashing.
    const adminUser = new User({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD, // Pass the plain text
      role: 'admin',
    });

    // 4. Save the user (this will trigger the pre-save hook)
    await adminUser.save();

    console.log('✅ Admin user successfully created!');
    console.log(`   Email: ${ADMIN_EMAIL}`);
    console.log(`   Password: ${ADMIN_PASSWORD} (You can use this to log in)`);

    process.exit();

  } catch (err) {
    // This will now catch validation errors (like minlength)
    console.error('❌ SEED SCRIPT FAILED:', err.message);
    process.exit(1);
  }
};

seedAdmin();