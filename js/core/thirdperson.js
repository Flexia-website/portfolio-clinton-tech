import * as THREE from "three";
export class ThirdPersonControls {
  constructor(camera, dom, world) { this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3(); this.camera = camera; if (this._groundInfo) { window.__world = world; window.__park = this; } else window.__flat = world; }
  update() {} dispose() {}
}
