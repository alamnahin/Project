# Shishu Vahan - School Bus Tracker MVP

This is a Minimum Viable Product (MVP) for a school bus tracking system that allows parents to see their assigned bus's live location on a map and send an emergency SOS alert to an admin and the driver.

## Project Structure

- `/backend` - Node.js/Express API with MongoDB and Socket.IO
- `/mobile` - React Native mobile app for parents and drivers
- `/admin` - React.js admin panel for managing routes, drivers, and parents

## Tech Stack

- Mobile Apps: React Native
- Backend API: Node.js with Express.js
- Database: MongoDB (using Mongoose)
- Real-time: Socket.IO
- Admin Panel: React.js
- Authentication: JSON Web Tokens (JWT)

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env` file with your configuration:
   ```
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/shishuvahan
   JWT_SECRET=your_jwt_secret_key
   ```

4. Start the server:
   ```
   npm run dev
   ```

### Mobile App Setup

1. Navigate to the mobile app directory:
   ```
   cd mobile/ShishuVahanMobile
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. For iOS, install CocoaPods dependencies:
   ```
   cd ios && pod install && cd ..
   ```

4. Start the React Native development server:
   ```
   npx react-native start
   ```

5. Run the app on iOS:
   ```
   npx react-native run-ios
   ```

6. Run the app on Android:
   ```
   npx react-native run-android
   ```

### Admin Panel Setup

1. Navigate to the admin panel directory:
   ```
   cd admin/shishu-vahan-admin
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm start
   ```

## Features

### Backend API

- User authentication (register/login) with JWT
- Role-based access control (parent, driver, admin)
- Route management
- Real-time location tracking with Socket.IO
- SOS alert system

### Mobile App

- Role-based UI (parent vs driver)
- Real-time bus location tracking on map
- SOS alert button for parents
- Trip start/end functionality for drivers
- SOS alert notifications for drivers

### Admin Panel

- User authentication (admin only)
- Management dashboard for routes, drivers, and parents
- Live bus tracking map
- SOS alert monitoring

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new parent
- `POST /api/auth/login` - Login for all roles

### Admin (Protected)

- `POST /api/admin/drivers` - Create a driver
- `POST /api/admin/routes` - Create a route
- `PUT /api/admin/routes/:routeId/assign` - Assign driver and parents to a route
- `GET /api/admin/routes` - Get all routes
- `GET /api/admin/parents` - Get all parents

## Real-time Events

### Socket.IO Rooms

- Each route has its own room (`route_{routeId}`)
- Admins join a special room to monitor all activity

### Events

- `driver:location_update` - Driver sends location updates
- `parent:sos_alert` - Parent sends SOS alert
- `server:location_updated` - Server broadcasts location to route room
- `server:sos_alert` - Server broadcasts SOS alert to route room and admins