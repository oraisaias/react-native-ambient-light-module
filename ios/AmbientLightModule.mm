#import "AmbientLightModule.h"

@implementation AmbientLightModule

RCT_EXPORT_MODULE()

// MARK: - TurboModule Setup

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
    return std::make_shared<facebook::react::NativeAmbientLightModuleSpecJSI>(params);
}

+ (NSString *)moduleName
{
  return @"AmbientLightModule";
}

// MARK: - Sensor Availability

- (void)isAvailable:(RCTPromiseResolveBlock)resolve
             reject:(RCTPromiseRejectBlock)reject
{
    // iOS does not provide public APIs for ambient light sensor
    resolve(@NO);
}

// MARK: - Sensor Control

- (void)startUpdates
{
    // No-op on iOS: ambient light sensor is not available via public APIs
    NSLog(@"[AmbientLightModule] startUpdates: Not supported on iOS");
}

- (void)stopUpdates
{
    // No-op on iOS
    NSLog(@"[AmbientLightModule] stopUpdates: Not supported on iOS");
}

- (void)setUpdateInterval:(double)ms
{
    // No-op on iOS
    NSLog(@"[AmbientLightModule] setUpdateInterval: Not supported on iOS");
}

// MARK: - Sensor Data

- (void)getCurrentIlluminance:(RCTPromiseResolveBlock)resolve
                       reject:(RCTPromiseRejectBlock)reject
{
    // Return dummy data or reject with error
    reject(@"NOT_SUPPORTED", @"Ambient light sensor is not supported on iOS", nil);
}

- (void)setSmoothingFactor:(double)value
{
    // No-op on iOS
    NSLog(@"[AmbientLightModule] setSmoothingFactor: Not supported on iOS");
}

- (void)getSensorInfo:(RCTPromiseResolveBlock)resolve
               reject:(RCTPromiseRejectBlock)reject
{
    // Reject with error - sensor not available
    reject(@"NOT_SUPPORTED", @"Ambient light sensor is not supported on iOS", nil);
}

// MARK: - Event Emitter Support

- (void)addListener:(NSString *)eventName
{
    // Required for RCTEventEmitter support
    // No-op: events are never emitted on iOS
}

- (void)removeListeners:(double)count
{
    // Required for RCTEventEmitter support
    // No-op: no listeners are registered on iOS
}

// MARK: - Required Methods

- (facebook::react::ModuleConstants<JS::NativeAmbientLightModule::Constants>)getConstants
{
    return [self constantsToExport];
}

- (facebook::react::ModuleConstants<JS::NativeAmbientLightModule::Constants>)constantsToExport
{
    return facebook::react::typedConstants<JS::NativeAmbientLightModule::Constants>({});
}

// Support for legacy bridge (if needed for compatibility)
+ (BOOL)requiresMainQueueSetup
{
    return NO;
}

@end
