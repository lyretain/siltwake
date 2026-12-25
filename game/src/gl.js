// Thin WebGL 1 helpers: compile programs, upload meshes, bind attributes.

export function createContext(canvas) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false, depth: true });
  if (!gl) throw new Error('WebGL is required to draw Siltwake');
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);
  gl.uintIndex = Boolean(gl.getExtension('OES_element_index_uint'));
  return gl;
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(log || 'shader compile failed');
  }
  return shader;
}

export function createProgram(gl, vsSource, fsSource) {
  const vs = compile(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSource);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || 'program link failed');
  }
  const uniforms = {};
  const attributes = {};
  const uCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < uCount; i += 1) {
    const info = gl.getActiveUniform(program, i);
    uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }
  const aCount = gl.getProgramParameter(program, gl.ACTIVE_ATTRIBUTES);
  for (let i = 0; i < aCount; i += 1) {
    const info = gl.getActiveAttrib(program, i);
    attributes[info.name] = gl.getAttribLocation(program, info.name);
  }
  return { program, uniforms, attributes };
}

export function createBuffer(gl, data, usage) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, usage || gl.STATIC_DRAW);
  return buffer;
}

export function createIndexBuffer(gl, data) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data, gl.STATIC_DRAW);
  return buffer;
}

export function uploadMesh(gl, mesh, usage) {
  return {
    position: createBuffer(gl, mesh.position, usage),
    normal: createBuffer(gl, mesh.normal, usage),
    color: createBuffer(gl, mesh.color, usage),
    index: createIndexBuffer(gl, mesh.index),
    count: mesh.index.length,
    type: mesh.index instanceof Uint32Array ? 5125 : 5123,
  };
}

export function replaceMesh(gl, gpu, mesh) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gpu.position);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.position, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gpu.normal);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.normal, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, gpu.color);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.color, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gpu.index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.index, gl.DYNAMIC_DRAW);
  gpu.count = mesh.index.length;
  gpu.type = mesh.index instanceof Uint32Array ? 5125 : 5123;
}

export function bindMesh(gl, gpu, attribs) {
  gl.bindBuffer(gl.ARRAY_BUFFER, gpu.position);
  gl.enableVertexAttribArray(attribs.aPos);
  gl.vertexAttribPointer(attribs.aPos, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gpu.normal);
  gl.enableVertexAttribArray(attribs.aNrm);
  gl.vertexAttribPointer(attribs.aNrm, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gpu.color);
  gl.enableVertexAttribArray(attribs.aCol);
  gl.vertexAttribPointer(attribs.aCol, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gpu.index);
}

export function drawMesh(gl, gpu) {
  gl.drawElements(gl.TRIANGLES, gpu.count, gpu.type, 0);
}
