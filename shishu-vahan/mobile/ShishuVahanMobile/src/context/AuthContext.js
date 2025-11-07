import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import io from 'socket.io-client';

// Create the context
const AuthContext = createContext();

// Provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [socket, setSocket] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('token');
        const storedUser = await AsyncStorage.getItem('user');
        
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          
          // Initialize socket connection
          const socketInstance = io('http://localhost:5001', {
            transports: ['websocket'],
            auth: {
              token: storedToken
            }
          });
          
          setSocket(socketInstance);
        }
      } catch (error) {
        console.error('Error checking auth:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkAuth();
  }, []);

  // Login function
  const login = async (userData, userToken) => {
    try {
      await AsyncStorage.setItem('token', userToken);
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      
      setToken(userToken);
      setUser(userData);
      
      // Initialize socket connection
      const socketInstance = io('http://localhost:5001', {
        transports: ['websocket'],
        auth: {
          token: userToken
        }
      });
      
      setSocket(socketInstance);
      
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      
      setToken(null);
      setUser(null);
      
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Join route room
  const joinRouteRoom = (routeId) => {
    if (socket && routeId) {
      socket.emit('join-route', routeId);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        socket,
        isLoading,
        login,
        logout,
        joinRouteRoom
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};