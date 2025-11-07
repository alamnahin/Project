import React from 'react';
import MapboxGL from '@rnmapbox/maps';
MapboxGL.setAccessToken('pk.eyJ1IjoiYWxhbW5haGluIiwiYSI6ImNtaG85czRxejAyZmMybHM2ZHphOWljZDgifQ.FSGRefYbtDiS4Y9A5G4bpw');
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import ParentHomeScreen from './src/screens/ParentHomeScreen';
import DriverHomeScreen from './src/screens/DriverHomeScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null; // Or a loading screen
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            {user.role === 'parent' ? (
              <Stack.Screen name="Home" component={ParentHomeScreen} />
            ) : user.role === 'driver' ? (
              <Stack.Screen name="Home" component={DriverHomeScreen} />
            ) : (
              <Stack.Screen name="Home" component={DriverHomeScreen} />
            )}
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
};

export default App;