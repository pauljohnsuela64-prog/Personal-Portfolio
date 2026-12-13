import type { MotionFrame, Renderer } from './scenes'

// Only the ambient color field belongs to the foundation. Scene artwork comes later.
function createGL(canvas: HTMLCanvasElement) {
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
    void main() {
      gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.);
    }`)
  attach(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    uniform vec4 field;
    out vec4 color;
    void main() {
      vec2 offset = (gl_FragCoord.xy - field.zw) / field.xy;
      float glow = 1. - smoothstep(0., .72, length(offset));
      color = vec4(.18, .17, .36, 1.) * (glow * .46);
    }`)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  const field = gl.getUniformLocation(program, 'field')
  return {
    draw(x: number, y: number) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform4f(field, canvas.width, canvas.height, x, canvas.height - y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      gl.useProgram(null)
      gl.deleteProgram(program)
    },
  }
}

export function createRenderer(host: HTMLElement, invalidate: () => void): Renderer {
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
    try { gpu = createGL(canvas) } catch { gpu = undefined }
  }
  if (gpu) {
    host.replaceChildren(canvas)
    host.dataset.renderer = 'webgl2'
    canvas.addEventListener('webglcontextlost', switchToCanvas)
  } else if (typeof CanvasRenderingContext2D !== 'undefined') {
    switchToCanvas()
  }

  return {
    render(frame: MotionFrame) {
      const scale = Math.min(frame.dpr, 1, Math.sqrt(1200000 / (frame.width * frame.height))) * frame.quality
      const width = Math.max(1, Math.round(frame.width * scale))
      const height = Math.max(1, Math.round(frame.height * scale))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      const x = width * (.76 + frame.pointer.x * .06)
      const y = height * (.46 + frame.pointer.y * .07 - (frame.reducedMotion ? 0 : frame.pageProgress * .2))
      if (gpu) gpu.draw(x, y)
      else if (cpu) {
        const gradient = cpu.createRadialGradient(x, y, 0, x, y, Math.max(width, height) * .65)
        gradient.addColorStop(0, 'rgba(46,43,92,.46)')
        gradient.addColorStop(1, 'transparent')
        cpu.clearRect(0, 0, width, height)
        cpu.fillStyle = gradient
        cpu.fillRect(0, 0, width, height)
      }
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', switchToCanvas)
      gpu?.dispose()
      canvas.remove()
      delete host.dataset.renderer
    },
  }
}
