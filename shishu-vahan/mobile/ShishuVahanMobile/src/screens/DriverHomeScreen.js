import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  PermissionsAndroid,
  Platform
} from 'react-native';
import MapboxGL from '@rnmapbox/maps';
import { useAuth } from '../context/AuthContext';
import Geolocation from 'react-native-geolocation-service';
import Sound from 'react-native-sound';

// Set Mapbox access token (this would need to be configured properly in a real app)
MapboxGL.setAccessToken('pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4M29iazA2Z2gycXA4N2pmbDZmangifQ.-g_vE53SD2WrJ6tFX7QHmA');

const DriverHomeScreen = () => {
  const { user, socket, joinRouteRoom } = useAuth();
  const [isTripActive, setIsTripActive] = useState(false);
  const [locationInterval, setLocationInterval] = useState(null);
  const [sosAlert, setSosAlert] = useState(null);

  // Enable playback for sound
  useEffect(() => {
    Sound.setCategory('Playback');
  }, []);

  // Join route room when component mounts
  useEffect(() => {
    if (user?.assignedRoute && socket) {
      joinRouteRoom(user.assignedRoute);
    }
  }, [user, socket, joinRouteRoom]);

  // Listen for SOS alerts
  useEffect(() => {
    if (!socket) return;

    const handleSosAlert = (data) => {
      setSosAlert(data);
      
      // Play alert sound
      const alertSound = new Sound('alert.mp3', Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.log('Failed to load the sound', error);
          return;
        }
        alertSound.play((success) => {
          if (success) {
            console.log('Successfully played sound');
          } else {
            console.log('Playback failed due to audio decoding errors');
          }
        });
      });
      
      Alert.alert(
        'SOS ALERT',
        `SOS received from parent at location: ${data.location.lat}, ${data.location.lng}`,
        [{ text: 'OK' }]
      );
    };

    socket.on('server:sos_alert', handleSosAlert);

    return () => {
      socket.off('server:sos_alert', handleSosAlert);
    };
  }, [socket]);

  const startTrip = async () => {
    try {
      // Request location permission
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to your location to track the bus',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Permission Denied', 'Location permission is required to track the bus');
          return;
        }
      }

      // Start location tracking
      const interval = setInterval(() => {
        Geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            
            // Emit location update
            if (socket && user?.assignedRoute) {
              socket.emit('driver:location_update', {
                routeId: user.assignedRoute,
                lat: latitude,
                lng: longitude
              });
            }
          },
          (error) => {
            console.log('Error getting location:', error);
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
      }, 20000); // Every 20 seconds
      
      setLocationInterval(interval);
      setIsTripActive(true);
      
      Alert.alert('Trip Started', 'Bus tracking is now active');
    } catch (error) {
      Alert.alert('Error', `Failed to start trip: ${error.message}`);
    }
  };

  const endTrip = () => {
    if (locationInterval) {
      clearInterval(locationInterval);
      setLocationInterval(null);
    }
    setIsTripActive(false);
    
    Alert.alert('Trip Ended', 'Bus tracking has been stopped');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Driver Dashboard</Text>
      
      {user?.assignedRoute ? (
        <View style={styles.content}>
          <TouchableOpacity
            style={[
              styles.tripButton,
              isTripActive ? styles.endTripButton : styles.startTripButton
            ]}
            onPress={isTripActive ? endTrip : startTrip}
          >
            <Text style={styles.tripButtonText}>
              {isTripActive ? 'END TRIP' : 'START TRIP'}
            </Text>
          </TouchableOpacity>
          
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>
              Trip Status: <Text style={isTripActive ? styles.activeText : styles.inactiveText}>
                {isTripActive ? 'ACTIVE' : 'INACTIVE'}
              </Text>
            </Text>
          </View>
          
          <MapboxGL.MapView
            style={styles.map}
            centerCoordinate={[-122.4324, 37.78825]}
            zoomLevel={12}
            styleURL={MapboxGL.StyleURL.Street}
          >
            <MapboxGL.Camera
              centerCoordinate={[-122.4324, 37.78825]}
              zoomLevel={12}
              followUserLocation={false}
            />
          </MapboxGL.MapView>
          
          {sosAlert && (
            <View style={styles.sosAlertContainer}>
              <Text style={styles.sosAlertTitle}>SOS ALERT RECEIVED</Text>
              <Text style={styles.sosAlertText}>
                Parent ID: {sosAlert.parentId}
              </Text>
              <Text style={styles.sosAlertText}>
                Location: {sosAlert.location.lat}, {sosAlert.location.lng}
              </Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.noRouteContainer}>
          <Text style={styles.noRouteText}>
            You are not assigned to any route yet. Please contact the administrator.
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  tripButton: {
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  startTripButton: {
    backgroundColor: '#34C759',
  },
  endTripButton: {
    backgroundColor: '#FF9500',
  },
  tripButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statusContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 8,
    marginBottom: 20,
  },
  statusText: {
    fontSize: 18,
    textAlign: 'center',
  },
  activeText: {
    color: '#34C759',
    fontWeight: 'bold',
  },
  inactiveText: {
    color: '#FF3B30',
    fontWeight: 'bold',
  },
  map: {
    flex: 1,
    height: 300,
    marginBottom: 20,
  },
  sosAlertContainer: {
    backgroundColor: '#FF3B30',
    padding: 20,
    borderRadius: 8,
  },
  sosAlertTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  sosAlertText: {
    color: 'white',
    fontSize: 16,
    marginBottom: 5,
  },
  noRouteContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noRouteText: {
    fontSize: 18,
    textAlign: 'center',
    color: '#666',
  },
});

export default DriverHomeScreen;