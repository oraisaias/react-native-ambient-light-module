import AmbientLightModule from './NativeAmbientLightModule';

export function multiply(a: number, b: number): number {
  return AmbientLightModule.multiply(a, b);
}
