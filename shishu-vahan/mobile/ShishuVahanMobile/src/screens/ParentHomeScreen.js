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

// Set Mapbox access token (this would need to be configured properly in a real app)
MapboxGL.setAccessToken('pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4M29iazA2Z2gycXA4N2pmbDZmangifQ.-g_vE53SD2WrJ6tFX7QHmA');

const ParentHomeScreen = () => {
  const { user, socket, joinRouteRoom } = useAuth();
  const [busLocation, setBusLocation] = useState(null);
  const [sosSent, setSosSent] = useState(false);

  // Join route room when component mounts
  useEffect(() => {
    if (user?.assignedRoute && socket) {
      joinRouteRoom(user.assignedRoute);
    }
  }, [user, socket, joinRouteRoom]);

  // Listen for bus location updates
  useEffect(() => {
    if (!socket) return;

    const handleLocationUpdate = (data) => {
      setBusLocation({
        latitude: data.lat,
        longitude: data.lng,
      });
    };

    socket.on('server:location_updated', handleLocationUpdate);

    return () => {
      socket.off('server:location_updated', handleLocationUpdate);
    };
  }, [socket]);

  // Listen for SOS alerts
  useEffect(() => {
    if (!socket) return;

    const handleSosAlert = (data) => {
      Alert.alert(
        'SOS Alert Received',
        'An SOS alert has been sent by a parent. Please check the admin panel for details.',
        [{ text: 'OK' }]
      );
    };

    socket.on('server:sos_alert', handleSosAlert);

    return () => {
      socket.off('server:sos_alert', handleSosAlert);
    };
  }, [socket]);

  const sendSosAlert = async () => {
    if (!socket || !user?.assignedRoute) {
      Alert.alert('Error', 'Not connected to server or not assigned to a route');
      return;
    }

    try {
      // Request location permission
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to your location to send SOS alerts',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Permission Denied', 'Location permission is required to send SOS alerts');
          return;
        }
      }

      // Get current location
      Geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          
          // Emit SOS alert
          socket.emit('parent:sos_alert', {
            routeId: user.assignedRoute,
            parentId: user.id,
            location: { lat: latitude, lng: longitude }
          });
          
          setSosSent(true);
          setTimeout(() => setSosSent(false), 3000);
          
          Alert.alert('SOS Sent', 'Your SOS alert has been sent to the driver and admin');
        },
        (error) => {
          Alert.alert('Error', `Failed to get location: ${error.message}`);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    } catch (error) {
      Alert.alert('Error', `Failed to send SOS: ${error.message}`);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bus Location</Text>
      
      {user?.assignedRoute ? (
        <>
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
            {busLocation && (
              <MapboxGL.MarkerView coordinate={[busLocation.longitude, busLocation.latitude]}>
                <View style={styles.markerContainer}>
                  <View style={styles.marker} />
                  <Text style={styles.markerText}>School Bus</Text>
                </View>
              </MapboxGL.MarkerView>
            )}
          </MapboxGL.MapView>
          
          <TouchableOpacity
            style={[styles.sosButton, sosSent && styles.sosButtonSent]}
            onPress={sendSosAlert}
          >
            <Text style={styles.sosButtonText}>
              {sosSent ? 'SOS SENT!' : 'SOS ALERT'}
            </Text>
          </TouchableOpacity>
        </>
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
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
  },
  marker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FF3B30',
    borderWidth: 2,
    borderColor: 'white',
  },
  markerText: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  sosButton: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    backgroundColor: '#FF3B30',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  sosButtonSent: {
    backgroundColor: '#34C759',
  },
  sosButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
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

export default ParentHomeScreen;