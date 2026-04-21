/// <reference types="vite/client" />

declare namespace THREE {
  type BufferAttribute = any
  type BufferGeometry = any
  type Camera = any
  type Clock = any
  type Color = any
  type DataTexture = any
  type LineSegments = any
  type Mesh = any
  type PlaneGeometry = any
  type RawShaderMaterial = any
  type Scene = any
  type Vector2 = any
  type Vector4 = any
  type WebGLRenderTarget = any
  type WebGLRenderer = any
}
declare module "three" {
  const THREE: any
  export = THREE
}
