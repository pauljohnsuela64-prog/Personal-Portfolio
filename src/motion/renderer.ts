import type { MotionFrame, Renderer } from './scenes'
import { createField, environment, stride } from './field'

function createGL(canvas: HTMLCanvasElement, data: Float32Array) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false })
  if (!gl) return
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
  attach(gl.VERTEX_SHADER, `#version 300 es
    layout(location=0) in vec4 particle;
    layout(location=1) in vec2 light;
    uniform vec3 viewport;
    out vec4 sprite;
    void main() {
      float tail = particle.w;
      float diameter = max(particle.z, 1.6 / viewport.z);
      vec2 center = particle.xy + vec2(0., tail * .5);
      gl_Position = vec4((center / viewport.xy * 2. - 1.) * vec2(1., -1.), 0., 1.);
      gl_PointSize = (diameter + abs(tail)) * viewport.z;
      sprite = vec4(tail / diameter, light, particle.z / diameter);
    }`)
  attach(gl.FRAGMENT_SHADER, `#version 300 es
    precision mediump float;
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
        p *= 1. + abs(tail);
        float fade = clamp(.5 + sign(tail) * p.y / max(.1, abs(tail)), 0., 1.);
        p.y = max(0., abs(p.y) - abs(tail) * .5);
        falloff = exp(-22. * dot(p,p)) * (1. - fade * .88);
        tint = mix(tone, vec3(1.,.95,.88), sprite.y);
      }
      color = vec4(tint, 1.) * (sprite.y * falloff * sprite.w);
    }`)
  gl.linkProgram(program)
  const buffer = gl.createBuffer()
  if (!buffer || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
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
      gl.uniform3f(viewport, frame.width, frame.height, scale)
      gl.uniform3fv(tone, rgb)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * stride)
      gl.drawArrays(gl.POINTS, 0, count)
    },
    dispose() {
      gl.deleteBuffer(buffer)
      gl.useProgram(null)
      gl.deleteProgram(program)
      if (!gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

function drawCanvas(ctx: CanvasRenderingContext2D, data: Float32Array, count: number, scale: number, rgb: number[]) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.clearRect(0, 0, ctx.canvas.width / scale, ctx.canvas.height / scale)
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
    host.dataset.renderer = 'webgl2'
    canvas.addEventListener('webglcontextlost', switchToCanvas)
  } else if (typeof CanvasRenderingContext2D !== 'undefined') switchToCanvas()
  else host.dataset.renderer = 'static'

  return {
    render(frame: MotionFrame) {
      if (!gpu && !cpu) return
      const scale = Math.min(frame.dpr, 1.5, Math.sqrt(1600000 / (frame.width * frame.height))) * frame.quality
      const width = Math.max(1, Math.round(frame.width * scale))
      const height = Math.max(1, Math.round(frame.height * scale))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      const count = field.update(frame)
      const rgb = environment(frame)
      if (gpu) gpu.draw(frame, count, scale, rgb)
      else if (cpu) drawCanvas(cpu, field.data, count, scale, rgb)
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
