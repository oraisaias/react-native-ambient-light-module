import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface SensorInfo {
  vendor: string;
  name: string;
  maxRange: number;
  resolution: number;
}

export interface IlluminanceData {
  lux: number;
}

export interface Spec extends TurboModule {
  // Check if ambient light sensor is available
  isAvailable(): Promise<boolean>;

  // Start receiving ambient light updates
  startUpdates(): void;

  // Stop receiving ambient light updates
  stopUpdates(): void;

  // Set update interval in milliseconds
  setUpdateInterval(ms: number): void;

  // Get current illuminance value
  getCurrentIlluminance(): Promise<IlluminanceData>;

  // Set smoothing factor for sensor data (0.0 - 1.0)
  setSmoothingFactor(value: number): void;

  // Get sensor information
  getSensorInfo(): Promise<SensorInfo>;

  // Add listener for TurboModule events
  addListener(eventName: string): void;
  removeListeners(count: number): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('AmbientLightModule');
