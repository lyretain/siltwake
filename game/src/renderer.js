// WebGL world pass: sky, terrain, water, landmarks, foliage and living figures.

import { WORLD } from './config.js';
import { bindMesh, createBuffer, createIndexBuffer, createProgram, drawMesh, replaceMesh, uploadMesh } from './gl.js';
import { createGridWater } from './meshes.js';
import { LIT_FS, LIT_VS, SKY_FS, SKY_VS, WATER_FS, WATER_VS } from './shaders.js';
import { buildFoliageMesh, buildLandmarkMesh } from './landmarks.js';
import { buildFigureMesh } from './figures.js';

export function createRenderer(gl, world) {
  const sky = createProgram(gl, SKY_VS, SKY_FS);
  const lit = createProgram(gl, LIT_VS, LIT_FS);
  const water = createProgram(gl, WATER_VS, WATER_FS);

  const skyBuf = createBuffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const terrain = uploadMesh(gl, world.buildTerrain());
  const marks = uploadMesh(gl, buildLandmarkMesh(world));
  const foliageItems = world.scatterFoliage();
  const foliage = uploadMesh(gl, buildFoliageMesh(world, foliageItems));
  const waterMesh = createGridWater(WORLD.half, WORLD.water, 64);
  const waterPos = createBuffer(gl, waterMesh.position);
  const waterIdx = createIndexBuffer(gl, waterMesh.index);
  let figures = uploadMesh(gl, {
    position: new Float32Array(9),
    normal: new Float32Array(9),
    color: new Float32Array(9),
    index: new Uint16Array([0, 1, 2]),
  }, gl.DYNAMIC_DRAW);

  function drawSky(look) {
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(sky.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf);
    gl.enableVertexAttribArray(sky.attributes.aPos);
    gl.vertexAttribPointer(sky.attributes.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform3fv(sky.uniforms.uZenith, look.zenith);
    gl.uniform3fv(sky.uniforms.uHorizon, look.horizon);
    gl.uniform3f(sky.uniforms.uSunDir, look.sunDir.x, look.sunDir.y, look.sunDir.z);
    gl.uniform3fv(sky.uniforms.uSunColor, look.sunColor);
    gl.uniform1f(sky.uniforms.uTime, look.time);
    gl.uniform1f(sky.uniforms.uNight, look.night);
    gl.uniform1f(sky.uniforms.uDusk, look.dusk);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST);
  }

  function drawLit(gpu, viewProj, look, cam) {
    gl.useProgram(lit.program);
    bindMesh(gl, gpu, lit.attributes);
    gl.uniformMatrix4fv(lit.uniforms.uViewProj, false, viewProj);
    gl.uniform3f(lit.uniforms.uSunDir, look.sunDir.x, look.sunDir.y, look.sunDir.z);
    gl.uniform3fv(lit.uniforms.uSunColor, look.sunColor);
    gl.uniform3fv(lit.uniforms.uAmb, look.amb);
    gl.uniform3fv(lit.uniforms.uFogColor, look.fog);
    gl.uniform3f(lit.uniforms.uCam, cam.x, cam.y, cam.z);
    gl.uniform1f(lit.uniforms.uFogNear, 160);
    gl.uniform1f(lit.uniforms.uFogFar, 860);
    gl.uniform1f(lit.uniforms.uTime, look.time);
    gl.uniform1f(lit.uniforms.uWet, look.mist || 0);
    drawMesh(gl, gpu);
  }

  function drawWater(viewProj, look, cam) {
    gl.useProgram(water.program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, waterPos);
    gl.enableVertexAttribArray(water.attributes.aPos);
    gl.vertexAttribPointer(water.attributes.aPos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, waterIdx);
    gl.uniformMatrix4fv(water.uniforms.uViewProj, false, viewProj);
    gl.uniform1f(water.uniforms.uTime, look.time);
    gl.uniform3f(water.uniforms.uSunDir, look.sunDir.x, look.sunDir.y, look.sunDir.z);
    gl.uniform3fv(water.uniforms.uSunColor, look.sunColor);
    gl.uniform3fv(water.uniforms.uFogColor, look.fog);
    gl.uniform3f(water.uniforms.uCam, cam.x, cam.y, cam.z);
    gl.uniform3f(water.uniforms.uDeep, 0.06, 0.18, 0.24);
    gl.uniform3f(water.uniforms.uShallow, 0.24, 0.48, 0.50);
    gl.uniform1f(water.uniforms.uFogNear, 160);
    gl.uniform1f(water.uniforms.uFogFar, 860);
    gl.uniform1f(water.uniforms.uNight, look.night);
    const type = waterMesh.index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    gl.drawElements(gl.TRIANGLES, waterMesh.index.length, type, 0);
    gl.disable(gl.BLEND);
  }

  function draw(viewProj, look, cam, live) {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(look.horizon[0], look.horizon[1], look.horizon[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    drawSky(look);
    drawLit(terrain, viewProj, look, cam);
    drawLit(marks, viewProj, look, cam);
    drawLit(foliage, viewProj, look, cam);
    drawWater(viewProj, look, cam);
    if (live) {
      replaceMesh(gl, figures, buildFigureMesh(world, live));
      drawLit(figures, viewProj, look, cam);
    }
  }

  return { draw, foliageItems };
}
