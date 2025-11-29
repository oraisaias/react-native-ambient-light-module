package com.ambientlightmodule

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.Handler
import android.os.Looper
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.modules.core.DeviceEventManagerModule

@ReactModule(name = AmbientLightModuleModule.NAME)
class AmbientLightModuleModule(private val reactContext: ReactApplicationContext) :
  NativeAmbientLightModuleSpec(reactContext), SensorEventListener {

  private var sensorManager: SensorManager? = null
  private var lightSensor: Sensor? = null
  private var isListening = false
  private var updateInterval: Long = 1000 // Default: 1 second
  private var smoothingFactor: Float = 0.5f // Default smoothing
  private var lastLuxValue: Float = 0f
  private var lastUpdateTime: Long = 0
  private val handler = Handler(Looper.getMainLooper())

  init {
    sensorManager = reactContext.getSystemService(Context.SENSOR_SERVICE) as? SensorManager
    lightSensor = sensorManager?.getDefaultSensor(Sensor.TYPE_LIGHT)
  }

  override fun getName(): String {
    return NAME
  }

  override fun isAvailable(promise: Promise) {
    try {
      val available = lightSensor != null
      promise.resolve(available)
    } catch (e: Exception) {
      promise.reject("ERROR", "Failed to check sensor availability: ${e.message}", e)
    }
  }

  override fun startUpdates() {
    if (lightSensor == null) {
      sendEvent("ambientLightDidUpdate", createErrorEvent("Sensor not available"))
      return
    }

    if (!isListening) {
      val success = sensorManager?.registerListener(
        this,
        lightSensor,
        SensorManager.SENSOR_DELAY_NORMAL
      ) ?: false

      if (success) {
        isListening = true
      }
    }
  }

  override fun stopUpdates() {
    if (isListening) {
      sensorManager?.unregisterListener(this)
      isListening = false
    }
  }

  override fun setUpdateInterval(ms: Double) {
    updateInterval = ms.toLong().coerceAtLeast(100) // Minimum 100ms
  }

  override fun getCurrentIlluminance(promise: Promise) {
    try {
      if (lightSensor == null) {
        promise.reject("ERROR", "Ambient light sensor not available on this device")
        return
      }

      // For now, return the last known value
      // In a full implementation, you might want to get a fresh reading
      val result = Arguments.createMap()
      result.putDouble("lux", lastLuxValue.toDouble())
      promise.resolve(result)
    } catch (e: Exception) {
      promise.reject("ERROR", "Failed to get illuminance: ${e.message}", e)
    }
  }

  override fun setSmoothingFactor(value: Double) {
    // Clamp value between 0.0 and 1.0
    smoothingFactor = value.toFloat().coerceIn(0f, 1f)
  }

  override fun getSensorInfo(promise: Promise) {
    try {
      if (lightSensor == null) {
        promise.reject("ERROR", "Ambient light sensor not available on this device")
        return
      }

      val sensor = lightSensor!!
      val info = Arguments.createMap()
      info.putString("vendor", sensor.vendor ?: "Unknown")
      info.putString("name", sensor.name ?: "Unknown")
      info.putDouble("maxRange", sensor.maximumRange.toDouble())
      info.putDouble("resolution", sensor.resolution.toDouble())
      promise.resolve(info)
    } catch (e: Exception) {
      promise.reject("ERROR", "Failed to get sensor info: ${e.message}", e)
    }
  }

  override fun addListener(eventName: String) {
    // Required for RCTDeviceEventEmitter support
    // No-op: actual listener registration happens via startUpdates()
  }

  override fun removeListeners(count: Double) {
    // Required for RCTDeviceEventEmitter support
    // No-op: actual listener unregistration happens via stopUpdates()
  }

  // SensorEventListener implementation
  override fun onSensorChanged(event: SensorEvent?) {
    if (event?.sensor?.type == Sensor.TYPE_LIGHT) {
      val currentTime = System.currentTimeMillis()

      // Throttle updates based on updateInterval
      if (currentTime - lastUpdateTime < updateInterval) {
        return
      }

      val rawLux = event.values[0]

      // Apply smoothing (exponential moving average)
      val smoothedLux = if (lastLuxValue == 0f) {
        rawLux
      } else {
        smoothingFactor * lastLuxValue + (1 - smoothingFactor) * rawLux
      }

      lastLuxValue = smoothedLux
      lastUpdateTime = currentTime

      // Send event to JavaScript
      val data = Arguments.createMap()
      data.putDouble("lux", smoothedLux.toDouble())
      data.putDouble("timestamp", currentTime.toDouble())
      sendEvent("ambientLightDidUpdate", data)
    }
  }

  override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {
    // Optional: You could emit an event here if accuracy changes
  }

  private fun sendEvent(eventName: String, params: WritableMap) {
    reactContext
      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
      ?.emit(eventName, params)
  }

  private fun createErrorEvent(message: String): WritableMap {
    val event = Arguments.createMap()
    event.putString("error", message)
    return event
  }

  override fun invalidate() {
    super.invalidate()
    stopUpdates()
  }

  companion object {
    const val NAME = "AmbientLightModule"
  }
}
