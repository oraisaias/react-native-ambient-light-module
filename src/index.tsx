import { NativeEventEmitter, NativeModules, Platform } from 'react-native';
import NativeAmbientLightModule from './NativeAmbientLightModule';
import type { SensorInfo, IlluminanceData } from './NativeAmbientLightModule';

const isTurboModuleEnabled = global.__turboModuleProxy != null;

const AmbientLightModuleModule = isTurboModuleEnabled
  ? NativeAmbientLightModule
  : NativeModules.AmbientLightModule;

const eventEmitter = new NativeEventEmitter(AmbientLightModuleModule);

// Event Types
export interface AmbientLightUpdateEvent {
  lux: number;
  timestamp: number;
}

export type AmbientLightEventListener = (event: AmbientLightUpdateEvent) => void;

// Re-export types
export type { SensorInfo, IlluminanceData };

/**
 * Check if ambient light sensor is available on the device.
 * Returns true on Android devices with light sensor, false on iOS.
 *
 * @returns Promise that resolves to boolean indicating availability
 */
export function isAvailable(): Promise<boolean> {
  return AmbientLightModuleModule.isAvailable();
}

/**
 * Start receiving ambient light sensor updates.
 * This will trigger the 'ambientLightDidUpdate' event.
 * Only works on Android.
 */
export function startUpdates(): void {
  AmbientLightModuleModule.startUpdates();
}

/**
 * Stop receiving ambient light sensor updates.
 */
export function stopUpdates(): void {
  AmbientLightModuleModule.stopUpdates();
}

/**
 * Set the update interval for sensor readings.
 *
 * @param ms - Update interval in milliseconds
 */
export function setUpdateInterval(ms: number): void {
  AmbientLightModuleModule.setUpdateInterval(ms);
}

/**
 * Get current illuminance value from the sensor.
 *
 * @returns Promise that resolves to object with lux value
 */
export function getCurrentIlluminance(): Promise<IlluminanceData> {
  return AmbientLightModuleModule.getCurrentIlluminance();
}

/**
 * Set smoothing factor for sensor data filtering (0.0 - 1.0).
 * Higher values = more smoothing, lower values = more responsive.
 *
 * @param value - Smoothing factor between 0.0 and 1.0
 */
export function setSmoothingFactor(value: number): void {
  AmbientLightModuleModule.setSmoothingFactor(value);
}

/**
 * Get information about the ambient light sensor.
 *
 * @returns Promise that resolves to sensor information
 */
export function getSensorInfo(): Promise<SensorInfo> {
  return AmbientLightModuleModule.getSensorInfo();
}

/**
 * Add a listener for ambient light updates.
 *
 * @param listener - Callback function to be called on updates
 * @returns Subscription object with remove() method
 */
export function addAmbientLightListener(
  listener: AmbientLightEventListener
): { remove: () => void } {
  const subscription = eventEmitter.addListener(
    'ambientLightDidUpdate',
    listener
  );
  return subscription;
}

/**
 * Remove all ambient light listeners.
 */
export function removeAllListeners(): void {
  eventEmitter.removeAllListeners('ambientLightDidUpdate');
}
