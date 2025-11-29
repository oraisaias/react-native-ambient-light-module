import React, { useEffect, useState } from 'react';
import {
  Text,
  View,
  StyleSheet,
  Platform,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import * as AmbientLight from 'react-native-ambient-light-module';
import type {
  AmbientLightUpdateEvent,
  SensorInfo,
} from 'react-native-ambient-light-module';

export default function App() {
  const [isAvailable, setIsAvailable] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [currentLux, setCurrentLux] = useState<number>(0);
  const [sensorInfo, setSensorInfo] = useState<SensorInfo | null>(null);
  const [updateInterval, setUpdateInterval] = useState<string>('1000');
  const [smoothingFactor, setSmoothingFactor] = useState<string>('0.5');
  const [events, setEvents] = useState<AmbientLightUpdateEvent[]>([]);

  useEffect(() => {
    checkAvailability();
  }, []);

  useEffect(() => {
    if (!isListening) return;

    const subscription = AmbientLight.addAmbientLightListener((event) => {
      setCurrentLux(event.lux);
      setEvents((prev) => [event, ...prev.slice(0, 9)]); // Keep last 10 events
    });

    return () => {
      subscription.remove();
    };
  }, [isListening]);

  const checkAvailability = async () => {
    try {
      const available = await AmbientLight.isAvailable();
      setIsAvailable(available);

      if (available) {
        const info = await AmbientLight.getSensorInfo();
        setSensorInfo(info);
      }
    } catch (error) {
      console.error('Error checking availability:', error);
    }
  };

  const handleStartUpdates = () => {
    try {
      AmbientLight.startUpdates();
      setIsListening(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to start updates');
    }
  };

  const handleStopUpdates = () => {
    try {
      AmbientLight.stopUpdates();
      setIsListening(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to stop updates');
    }
  };

  const handleSetUpdateInterval = () => {
    const interval = parseInt(updateInterval, 10);
    if (isNaN(interval) || interval < 100) {
      Alert.alert('Error', 'Interval must be at least 100ms');
      return;
    }
    AmbientLight.setUpdateInterval(interval);
    Alert.alert('Success', `Update interval set to ${interval}ms`);
  };

  const handleSetSmoothingFactor = () => {
    const factor = parseFloat(smoothingFactor);
    if (isNaN(factor) || factor < 0 || factor > 1) {
      Alert.alert('Error', 'Smoothing factor must be between 0.0 and 1.0');
      return;
    }
    AmbientLight.setSmoothingFactor(factor);
    Alert.alert('Success', `Smoothing factor set to ${factor}`);
  };

  const handleGetCurrentIlluminance = async () => {
    try {
      const result = await AmbientLight.getCurrentIlluminance();
      setCurrentLux(result.lux);
      Alert.alert('Current Illuminance', `${result.lux.toFixed(2)} lux`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to get illuminance');
    }
  };

  // iOS Not Supported View
  if (Platform.OS === 'ios') {
    return (
      <View style={styles.container}>
        <View style={styles.notSupportedContainer}>
          <Text style={styles.notSupportedIcon}>⚠️</Text>
          <Text style={styles.notSupportedTitle}>Not Supported on iOS</Text>
          <Text style={styles.notSupportedText}>
            Apple does not provide public APIs to access the ambient light
            sensor on iOS devices.
          </Text>
          <Text style={styles.notSupportedText}>
            This module only works on Android.
          </Text>
        </View>
      </View>
    );
  }

  // Android View
  return (
    <ScrollView style={styles.scrollView}>
      <View style={styles.container}>
        <Text style={styles.title}>Ambient Light Sensor</Text>

        {/* Sensor Status */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sensor Status</Text>
          <View style={styles.statusRow}>
            <Text style={styles.label}>Available:</Text>
            <Text
              style={[
                styles.statusText,
                isAvailable ? styles.statusAvailable : styles.statusUnavailable,
              ]}
            >
              {isAvailable ? '✓ Yes' : '✗ No'}
            </Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.label}>Listening:</Text>
            <Text
              style={[
                styles.statusText,
                isListening ? styles.statusAvailable : styles.statusUnavailable,
              ]}
            >
              {isListening ? '✓ Active' : '✗ Inactive'}
            </Text>
          </View>
        </View>

        {/* Current Reading */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Current Illuminance</Text>
          <Text style={styles.luxValue}>{currentLux.toFixed(2)}</Text>
          <Text style={styles.luxUnit}>lux</Text>
          <TouchableOpacity
            style={[styles.button, !isAvailable && styles.buttonDisabled]}
            onPress={handleGetCurrentIlluminance}
            disabled={!isAvailable}
          >
            <Text style={styles.buttonText}>Get Current Value</Text>
          </TouchableOpacity>
        </View>

        {/* Controls */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Controls</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[
                styles.button,
                styles.buttonHalf,
                (!isAvailable || isListening) && styles.buttonDisabled,
              ]}
              onPress={handleStartUpdates}
              disabled={!isAvailable || isListening}
            >
              <Text style={styles.buttonText}>Start Updates</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                styles.buttonHalf,
                !isListening && styles.buttonDisabled,
              ]}
              onPress={handleStopUpdates}
              disabled={!isListening}
            >
              <Text style={styles.buttonText}>Stop Updates</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Settings</Text>

          <Text style={styles.label}>Update Interval (ms)</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={updateInterval}
              onChangeText={setUpdateInterval}
              keyboardType="numeric"
              placeholder="1000"
            />
            <TouchableOpacity
              style={[styles.button, styles.buttonSmall]}
              onPress={handleSetUpdateInterval}
            >
              <Text style={styles.buttonText}>Set</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Smoothing Factor (0.0 - 1.0)</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={smoothingFactor}
              onChangeText={setSmoothingFactor}
              keyboardType="decimal-pad"
              placeholder="0.5"
            />
            <TouchableOpacity
              style={[styles.button, styles.buttonSmall]}
              onPress={handleSetSmoothingFactor}
            >
              <Text style={styles.buttonText}>Set</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Sensor Info */}
        {sensorInfo && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sensor Information</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Vendor:</Text>
              <Text style={styles.infoValue}>{sensorInfo.vendor}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name:</Text>
              <Text style={styles.infoValue}>{sensorInfo.name}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Max Range:</Text>
              <Text style={styles.infoValue}>
                {sensorInfo.maxRange.toFixed(2)} lux
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Resolution:</Text>
              <Text style={styles.infoValue}>
                {sensorInfo.resolution.toFixed(4)} lux
              </Text>
            </View>
          </View>
        )}

        {/* Event History */}
        {events.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Recent Events</Text>
            {events.map((event, index) => (
              <View key={index} style={styles.eventRow}>
                <Text style={styles.eventLux}>{event.lux.toFixed(2)} lux</Text>
                <Text style={styles.eventTime}>
                  {new Date(event.timestamp).toLocaleTimeString()}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#333',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    marginTop: 12,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusAvailable: {
    color: '#4CAF50',
  },
  statusUnavailable: {
    color: '#F44336',
  },
  luxValue: {
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#2196F3',
    marginVertical: 8,
  },
  luxUnit: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonHalf: {
    flex: 1,
    marginHorizontal: 4,
  },
  buttonSmall: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginLeft: 8,
  },
  buttonDisabled: {
    backgroundColor: '#BDBDBD',
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  eventRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  eventLux: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  eventTime: {
    fontSize: 12,
    color: '#999',
  },
  notSupportedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  notSupportedIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  notSupportedTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF9800',
    marginBottom: 16,
    textAlign: 'center',
  },
  notSupportedText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 24,
  },
});
