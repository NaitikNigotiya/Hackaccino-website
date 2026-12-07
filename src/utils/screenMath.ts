import * as THREE from 'three';

export interface ScreenWorldMetrics {
  center: THREE.Vector3;
  normal: THREE.Vector3;
  up: THREE.Vector3;
  width: number;
  height: number;
  distanceByHeight: number;
  distanceByWidth: number;
  finalDistance: number;
  quaternion: THREE.Quaternion;
}

const _normalMatrix = new THREE.Matrix3();
const _v0 = new THREE.Vector3();
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _right = new THREE.Vector3();
const _rotMatrix = new THREE.Matrix4();

/**
 * Computes exact world-space center, normal, up direction, width, height, and
 * viewport-filling dolly distance from the live `Screen` mesh geometry.
 */
export function computeScreenWorldMetrics(
  screenMesh: THREE.Mesh,
  camera: THREE.PerspectiveCamera,
  target = {
    center: new THREE.Vector3(),
    normal: new THREE.Vector3(),
    up: new THREE.Vector3(),
    width: 1,
    height: 1,
    distanceByHeight: 1,
    distanceByWidth: 1,
    finalDistance: 1,
    quaternion: new THREE.Quaternion(),
  }
): ScreenWorldMetrics {
  screenMesh.updateWorldMatrix(true, false);

  const geo = screenMesh.geometry;
  if (!geo.boundingBox) {
    geo.computeBoundingBox();
  }

  const bbox = geo.boundingBox!;
  bbox.getCenter(target.center).applyMatrix4(screenMesh.matrixWorld);

  // Read the first vertex normal from the baked display mesh so tilted lid geometry is exact.
  const normalAttr = geo.getAttribute('normal');
  if (normalAttr && normalAttr.count > 0) {
    _v0.fromBufferAttribute(normalAttr, 0);
  } else {
    _v0.set(0, 0, 1);
  }

  _normalMatrix.getNormalMatrix(screenMesh.matrixWorld);
  target.normal.copy(_v0).applyMatrix3(_normalMatrix).normalize();

  // Compute true screen up vector orthogonal to normal using world +Y projected onto screen plane.
  _v1.set(0, 1, 0);
  _right.crossVectors(_v1, target.normal).normalize();
  target.up.crossVectors(target.normal, _right).normalize();

  // World-space width along screen right axis and height along screen up axis.
  _v2.set(bbox.max.x - bbox.min.x, bbox.max.y - bbox.min.y, bbox.max.z - bbox.min.z);
  _v2.applyMatrix4(_rotMatrix.extractRotation(screenMesh.matrixWorld));

  // Project bounding extent of the planar quad onto right & up axes via world-transformed corners
  const posAttr = geo.getAttribute('position');
  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;
  for (let i = 0; i < posAttr.count; i++) {
    _v0.fromBufferAttribute(posAttr, i).applyMatrix4(screenMesh.matrixWorld);
    const u = _v0.dot(_right);
    const v = _v0.dot(target.up);
    if (u < minU) minU = u;
    if (u > maxU) maxU = u;
    if (v < minV) minV = v;
    if (v > maxV) maxV = v;
  }

  target.width = Math.max(maxU - minU, 0.01);
  target.height = Math.max(maxV - minV, 0.01);

  const verticalFov = THREE.MathUtils.degToRad(camera.fov) / Math.max(camera.zoom, 0.01);
  const tanHalfV = Math.tan(verticalFov / 2);
  const horizontalFov = 2 * Math.atan(tanHalfV * camera.aspect);
  const tanHalfH = Math.tan(horizontalFov / 2);

  target.distanceByHeight = target.height / (2 * tanHalfV);
  target.distanceByWidth = target.width / (2 * tanHalfH);
  target.finalDistance = Math.max(
    camera.near + 0.04,
    Math.min(target.distanceByHeight, target.distanceByWidth) * 0.9
  );

  _rotMatrix.makeBasis(_right, target.up, target.normal);
  target.quaternion.setFromRotationMatrix(_rotMatrix);

  return target;
}
