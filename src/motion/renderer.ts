import clouds from './nebula.glsl?raw'
import { atmosphere, drawGas } from './atmosphere'
import fragment from './grazing.glsl?raw'
import type { MotionFrame, Renderer } from './scenes'
import { createField, environment, stride } from './field'

function createGL(canvas: HTMLCanvasElement, data: Float32Array) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false })
  if (!gl) return
  return createPasses(gl, canvas, data)
}

function beginLink(gl: WebGL2RenderingContext, vertex: string, pixel: string) {
  const program = gl.createProgram()
  if (!program) return
  const attach = (type: number, source: string) => {
    const stage = gl.createShader(type)
    if (!stage) return
    gl.shaderSource(stage, source)
    gl.compileShader(stage)
    gl.attachShader(program, stage)
    gl.deleteShader(stage)
  }
  attach(gl.VERTEX_SHADER, vertex)
  attach(gl.FRAGMENT_SHADER, pixel)
  gl.linkProgram(program)
  return program
}

function finishLink(gl: WebGL2RenderingContext, program: WebGLProgram | undefined) {
  if (!program) return
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program
  gl.deleteProgram(program)
}

function link(gl: WebGL2RenderingContext, vertex: string, pixel: string) {
  return finishLink(gl, beginLink(gl, vertex, pixel))
}

function createPasses(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement, data: Float32Array) {
  const program = beginLink(gl, `#version 300 es
    layout(location=0) in vec4 particle;
    layout(location=1) in vec2 light;
    uniform vec3 viewport;
    uniform vec3 warp;
    out vec2 axis;
    out vec4 sprite;
    void main() {
      vec2 radial = particle.xy - warp.xy;
      axis = normalize(mix(vec2(0.,1.), radial / max(length(radial),1.), warp.z) + vec2(.0001,0.));
      float tail = particle.w * (1. + 2.5 * warp.z);
      float diameter = max(particle.z, 1.6 / viewport.z);
      vec2 center = particle.xy + axis * tail * .5;
      gl_Position = vec4((center / viewport.xy * 2. - 1.) * vec2(1., -1.), 0., 1.);
      gl_PointSize = (diameter + abs(tail)) * viewport.z;
      sprite = vec4(tail / diameter, light, particle.z / diameter);
    }`, `#version 300 es
    precision mediump float;
    in vec2 axis;
    in vec4 sprite;
    uniform vec3 tone;
    out vec4 color;
    void main() {
      vec2 p = gl_PointCoord - .5;
      float falloff;
      vec3 tint;
      if (sprite.z > .5) {
        p.y += .09 * sin(p.x * 7.) * cos(p.y * 6.);
        falloff = pow(max(0., 1. - dot(p,p) * 4.), 3.);
        tint = tone;
      } else {
        float tail = sprite.x;
        p = vec2(dot(p, vec2(axis.y,-axis.x)), dot(p,axis)) * (1. + abs(tail));
        float fade = clamp(.5 + sign(tail) * p.y / max(.1, abs(tail)), 0., 1.);
        p.y = max(0., abs(p.y) - abs(tail) * .5);
        falloff = exp(-22. * dot(p,p)) * (1. - fade * .88);
        tint = mix(tone, vec3(1.,.95,.88), sprite.y);
      }
      color = vec4(tint, 1.) * (sprite.y * falloff * sprite.w);
    }`)
  if (!program) return
  const triangle = `#version 300 es
    void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`
  const horizon = beginLink(gl, triangle, fragment)
  if (!horizon) {
    gl.deleteProgram(program)
    return
  }
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  // Queue the nebula alongside the star and horizon programs on supporting drivers.
  const cloudProgram = parallel ? beginLink(gl, triangle, clouds) : undefined
  let passes: ReturnType<typeof bindPasses>
  return {
    draw(frame: MotionFrame, count: number, scale: number, rgb: number[]) {
      if (!passes) {
        // Asking for LINK_STATUS or uniforms before completion stalls the input thread.
        if (parallel && (!gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR) ||
          !gl.getProgramParameter(horizon, parallel.COMPLETION_STATUS_KHR))) return 'pending' as const
        if (!gl.getProgramParameter(program, gl.LINK_STATUS) ||
            !gl.getProgramParameter(horizon, gl.LINK_STATUS)) return false
        passes = bindPasses(gl, canvas, data, program, horizon, triangle, parallel, cloudProgram)
        if (!passes) return false
      }
      return passes.draw(frame, count, scale, rgb)
    },
    dispose() {
      if (!passes && cloudProgram) gl.deleteProgram(cloudProgram)
      passes?.dispose()
      gl.useProgram(null)
      gl.deleteProgram(horizon)
      gl.deleteProgram(program)
      if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

function bindPasses(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement, data: Float32Array,
  program: WebGLProgram, horizon: WebGLProgram, triangle: string, parallel: KHR_parallel_shader_compile | null,
  cloudProgram: WebGLProgram | undefined) {
  const buffer = gl.createBuffer()
  if (!buffer) return
  const grain = gl.createTexture()
  if (!grain) {
    gl.deleteBuffer(buffer)
    return
  }
  const noise = new Uint8Array(256 * 256 * 2)
  let seed = 1991
  for (let i = 0; i < noise.length; i++) {
    seed = seed * 16807 % 2147483647
    noise[i] = seed % 256
  }
  gl.bindTexture(gl.TEXTURE_2D, grain)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, 256, 256, 0, gl.RG, gl.UNSIGNED_BYTE, noise)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  const view = gl.getUniformLocation(horizon, 'view')
  const motion = gl.getUniformLocation(horizon, 'motion')
  let pending = cloudProgram
  function prepareClouds() {
    if (parallel) {
      if (!pending) return null
      if (!gl.getProgramParameter(pending, parallel.COMPLETION_STATUS_KHR)) return
    }
    const pass = pending ? finishLink(gl, pending) : link(gl, triangle, clouds)
    pending = undefined
    if (!pass) return null
    return { pass, view: gl.getUniformLocation(pass, 'view'), drift: gl.getUniformLocation(pass, 'drift') }
  }
  let gas: ReturnType<typeof prepareClouds> | undefined
  const warp = gl.getUniformLocation(program, 'warp')
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, stride * 4, 0)
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, stride * 4, 16)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)
  const viewport = gl.getUniformLocation(program, 'viewport')
  const tone = gl.getUniformLocation(program, 'tone')
  return {
    draw(frame: MotionFrame, count: number, scale: number, rgb: number[]) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      const { width, height, pointer, elapsed } = frame
      const p = frame.active === 'home' ? frame.progress : 1
      const light = atmosphere(frame)
      const mix = 1 - light.horizon
      if (gas === undefined && (parallel || light.nebula || (frame.active === 'home' && p > .3))) {
        gas = prepareClouds()
      }
      const mobile = width <= 700
      const x = width * (mobile ? .58 : .747) + pointer.x * 14 - p * width * .045
      const y = height * (mobile ? .712 : .505) + pointer.y * 12 - p * height * .055
      if (mix < 1) {
        const radius = Math.min(width * (mobile ? .203 : .133), height * (mobile ? .106 : .215))
          * (1 + .17 * Math.sin(p * Math.PI)) * (1 - .76 * mix)
        gl.useProgram(horizon)
        gl.blendColor(0, 0, 0, 1 - mix)
        gl.blendFunc(gl.CONSTANT_ALPHA, gl.ZERO)
        gl.uniform4f(view, canvas.width, canvas.height, x * scale, canvas.height - y * scale)
        gl.uniform4f(motion, radius * scale, elapsed * .72 + p * 4, .285 + .13 * p - pointer.y * .075, p)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      if (light.nebula && gas !== undefined) {
        if (!gas) return false
        gl.useProgram(gas.pass)
        gl.blendColor(0, 0, 0, light.nebula)
        gl.blendFunc(gl.CONSTANT_ALPHA, gl.ZERO)
        gl.uniform4f(gas.view, canvas.width, canvas.height, frame.active === 'home' ? p - 1 : frame.progress, Number(mobile))
        gl.uniform3f(gas.drift, pointer.x, pointer.y, elapsed)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      if (!p) return
      gl.useProgram(program)
      gl.blendColor(0, 0, 0, Math.min(1, mix + Math.abs(frame.velocity) * Math.min(1, p * 6)))
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE)
      gl.uniform3f(warp, x, y, Math.sin(p * Math.PI))
      gl.uniform3f(viewport, frame.width, frame.height, scale)
      gl.uniform3fv(tone, rgb)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * stride)
      gl.drawArrays(gl.POINTS, 0, count)
    },
    dispose() {
      gl.deleteBuffer(buffer)
      if (pending) gl.deleteProgram(pending)
      if (gas) gl.deleteProgram(gas.pass)
      gl.deleteTexture(grain)
    },
  }
}

function drawCanvas(ctx: CanvasRenderingContext2D, frame: MotionFrame, data: Float32Array, count: number, scale: number, rgb: number[]) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.clearRect(0, 0, ctx.canvas.width / scale, ctx.canvas.height / scale)
  drawGas(ctx, frame)
  const tint = 'rgb(' + rgb.map(c => Math.round(c * 255)).join(',') + ')'
  for (let i = 0; i < count * stride; i += stride) {
    const x = data[i], y = data[i + 1], size = data[i + 2], tail = data[i + 3]
    ctx.globalAlpha = data[i + 4]
    if (data[i + 5]) {
      const radius = size * .5
      const haze = ctx.createRadialGradient(x, y, 0, x, y, radius)
      haze.addColorStop(0, tint)
      haze.addColorStop(1, 'transparent')
      ctx.fillStyle = haze
      ctx.fillRect(x - radius, y - radius, size, size)
    } else {
      const r = size * .2
      ctx.fillStyle = size > 3 ? '#fff4e4' : tint
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
      if (Math.abs(tail) > 1) {
        ctx.globalAlpha *= .34
        ctx.fillRect(x - r, y, r * 2, tail)
      }
    }
  }
}

export function createRenderer(host: HTMLElement, invalidate: () => void): Renderer {
  const field = createField()
  let canvas = document.createElement('canvas')
  let gpu: ReturnType<typeof createGL>
  let cpu: CanvasRenderingContext2D | null = null

  function switchToCanvas() {
    canvas.removeEventListener('webglcontextlost', switchToCanvas)
    gpu?.dispose()
    gpu = undefined
    canvas = document.createElement('canvas')
    try { cpu = canvas.getContext('2d') } catch { cpu = null }
    host.replaceChildren(canvas)
    host.dataset.renderer = cpu ? 'canvas2d' : 'static'
    invalidate()
  }

  if (typeof WebGL2RenderingContext !== 'undefined') {
    try { gpu = createGL(canvas, field.data) } catch { gpu = undefined }
  }
  if (gpu) {
    host.replaceChildren(canvas)
    host.dataset.renderer = 'preparing'
    canvas.addEventListener('webglcontextlost', switchToCanvas)
  } else if (typeof CanvasRenderingContext2D !== 'undefined') switchToCanvas()
  else host.dataset.renderer = 'static'

  return {
    render(frame: MotionFrame) {
      if (!gpu && !cpu) return
      const cap = frame.active !== 'home' && frame.active !== 'about' && frame.active !== 'skills' ? 1.5 : frame.width <= 700 ? 1.22 : 1
      const scale = Math.min(frame.dpr, cap, Math.sqrt(1550000 / (frame.width * frame.height))) * frame.quality
      const width = Math.max(1, Math.round(frame.width * scale))
      const height = Math.max(1, Math.round(frame.height * scale))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      // At the origin the opaque shader supplies its own stars.
      const onlyHorizon = gpu && frame.active === 'home' && frame.progress === 0
      const count = onlyHorizon ? field.countFor(frame) : field.update(frame)
      const rgb = environment(frame)
      if (gpu) {
        const result = gpu.draw(frame, count, scale, rgb)
        if (result === 'pending') return
        if (result === false) return switchToCanvas()
        if (host.dataset.renderer !== 'webgl2') host.dataset.renderer = 'webgl2'
      }
      if (cpu) drawCanvas(cpu, frame, field.data, count, scale, rgb)
      if (host.dataset.particles !== String(count)) host.dataset.particles = String(count)
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', switchToCanvas)
      gpu?.dispose()
      canvas.remove()
      delete host.dataset.renderer
      delete host.dataset.particles
    },
  }
}
