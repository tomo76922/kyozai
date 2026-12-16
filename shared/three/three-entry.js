// shared/three/three.min.js の つくりかた（とちぎ たびすごろく・ぴよぴよ ラン で つかう）（three.js の 中身は かえず、つかう 部分だけを まとめる）
//   npm i three@0.187.0 esbuild
//   npx esbuild three-entry.js --bundle --minify --format=iife --global-name=THREE --legal-comments=inline --outfile=three.min.js
export {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, HemisphereLight, DirectionalLight, AmbientLight,
  Mesh, Group, Object3D, InstancedMesh, Matrix4, Vector2, Vector3, Quaternion, Euler, Box3, Spherical,
  Shape, ShapeGeometry, ExtrudeGeometry, PlaneGeometry, BoxGeometry, CylinderGeometry, ConeGeometry,
  SphereGeometry, CircleGeometry, RingGeometry, IcosahedronGeometry, DodecahedronGeometry,
  BufferGeometry, BufferAttribute, Float32BufferAttribute,
  MeshLambertMaterial, MeshBasicMaterial, MeshStandardMaterial, LineBasicMaterial,
  CanvasTexture, Texture, SRGBColorSpace, Sprite, SpriteMaterial,
  DoubleSide, FrontSide, PCFSoftShadowMap, PCFShadowMap, MathUtils, QuadraticBezierCurve3, CatmullRomCurve3,
  Clock, REVISION, NearestFilter, LinearFilter, LinearMipmapLinearFilter, Vector4
} from 'three';
// きれい の ときだけ つかう 効果（光の ぼかし・奥行きの ぼけ）：とちぎ たびすごろく
export { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
export { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
export { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
export { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
export { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
