// Open the graphics driver away from the input thread. The actual scene
// retains its single DOM canvas and the existing context-loss recovery.
const gl = new OffscreenCanvas(1, 1).getContext('webgl2', { antialias: false, depth: false })
gl?.getExtension('WEBGL_lose_context')?.loseContext()
postMessage('ready')
