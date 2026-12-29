// A transparent weather pass. The photograph, typography and controls stay in the DOM.
(() => {
  const root = document.documentElement
  const canvas = document.querySelector('.weather canvas')
  const hero = document.querySelector('.hero')
  const identity = document.querySelector('.identity')
  const bridge = document.querySelector('.gantry')
  const world = document.querySelector('.world')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const constrained = !!navigator.connection?.saveData
  let gl, spray, uniforms, tried = false, running = false, request
  let pointerX = 0, pointerY = 0, x = 0, y = 0, last = 0, elapsed = 0
  let interval = 1000 / 30
  let width = 1, height = 1, heroHeight = 1
  let pixels = 215000, slowFrames = 0

  const vertex = `
    attribute vec2 pos;
    varying vec2 uv;
    void main(){
      uv = vec2(pos.x, -pos.y) * .5 + .5;
      gl_Position = vec4(pos, 0., 1.);
    }`
  const fragment = `
    precision highp float;
    varying vec2 uv;
    uniform sampler2D field;
    uniform float seconds, aspect, scroll, hero;
    uniform vec2 pointer;
    // Interpolated, tileable noise, advected at different speeds at each octave.
    float n(vec2 v) {
      vec2 f = fract(v);
      f = f*f*(3.0-2.0*f);
      return texture2D(field,(floor(v)+f+.5)/128.).r;
    }
    float eddies(vec2 p, vec2 u) {
      mat2 turn=mat2(1.68,1.16,-1.16,1.68);
      float value=.53*n(p+u);
      p=turn*p;
      value+=.27*n(p-u*.77);
      p=turn*p;
      value+=.135*n(p-u*.41);
      return value+.065*n(turn*p+u*.62);
    }
    float specks(vec2 p, float t, float size) {
      p *= size;
      p -= vec2(t*.32,-t*.13);
      vec2 id=floor(p);
      vec2 q=fract(p)-.5;
      vec2 seed=texture2D(field,(id+.5)/128.).rg;
      q+=.68*(seed-.5);
      q+=vec2(.08*cos(t+seed.y*19.), .08*sin(t*.84+seed.x*18.));
      float lens=1.-smoothstep(.009,.032+seed.x*.012,length(q));
      return lens*smoothstep(.73,.98,seed.y)*(.48+.46*sin(t+seed.x*80.));
    }
    void main(){
      vec2 p=vec2((uv.x-.5)*aspect,uv.y);
      float t=seconds;
      vec2 cloud=p+vec2(0.,scroll*.065)-pointer*.06;
      vec2 wind=vec2(-t*.24,t*.045);
      float curl=eddies(cloud*3.3,wind*.49);
      float billow=eddies(cloud*vec2(4.,6.)+vec2(1.6,-1.05)*curl,wind);
      float veil=eddies(cloud*vec2(6.,12.)-1.25*billow+7.9,-wind*1.2);
      float bank=exp(-pow(abs(uv.y-.58)*3.9,2.));
      float edge=smoothstep(.08,.44,abs(uv.x-.5));
      float left=1.-smoothstep(.14,.54,abs(uv.y-.35));
      float focus=1.-smoothstep(.04,.31,length(p-pointer*vec2(aspect,1.)*.5-vec2(0.,.5)));
      float vapor=smoothstep(.24,.79,billow*.72+veil*.47-.085);
      float coverage=mix(.082+.105*edge+.035*focus,.077*left+bank*(.09+.53*edge)+.04*focus,hero);
      float opacity=coverage*vapor;
      vec3 tint=mix(vec3(.02,.35,.26),vec3(.29,.91,.63),veil+bank*.18);
      float sparks=specks(p,t,16.)*.50+specks(p+4.,t*.58,24.)*.25;
      sparks *= (.25+.75*edge)*smoothstep(.035,.34,uv.y)*(1.-smoothstep(.75,.96,uv.y));
      gl_FragColor=vec4(tint*opacity+vec3(.87,1.,.47)*sparks,opacity+sparks);
    }`

  function prepare() {
    tried = true
    if (constrained) return
    const context = canvas.getContext('webgl', {
      alpha:true, antialias:false, depth:false, stencil:false,
      powerPreference:'low-power', premultipliedAlpha:true
    })
    if (!context) return useSpray()
    const program = context.createProgram()
    for (const [type, code] of [[context.VERTEX_SHADER,vertex],[context.FRAGMENT_SHADER,fragment]]) {
      const shader = context.createShader(type)
      context.shaderSource(shader,code)
      context.compileShader(shader)
      context.attachShader(program,shader)
      context.deleteShader(shader)
    }
    context.linkProgram(program)
    if (!context.getProgramParameter(program,context.LINK_STATUS)) {
      context.deleteProgram(program)
      return
    }
    context.useProgram(program)
    const buffer = context.createBuffer()
    context.bindBuffer(context.ARRAY_BUFFER,buffer)
    context.bufferData(context.ARRAY_BUFFER,new Float32Array([-1,-1, 3,-1, -1,3]),context.STATIC_DRAW)
    const attr = context.getAttribLocation(program,'pos')
    context.enableVertexAttribArray(attr)
    context.vertexAttribPointer(attr,2,context.FLOAT,false,0,0)

    const noise = new Uint8Array(128*128*4)
    for (let k=0;k<noise.length;k++) noise[k]=Math.floor(Math.random()*256)
    context.bindTexture(context.TEXTURE_2D,context.createTexture())
    context.texImage2D(context.TEXTURE_2D,0,context.RGBA,128,128,0,context.RGBA,context.UNSIGNED_BYTE,noise)
    context.texParameteri(context.TEXTURE_2D,context.TEXTURE_MIN_FILTER,context.LINEAR)
    context.texParameteri(context.TEXTURE_2D,context.TEXTURE_MAG_FILTER,context.LINEAR)
    uniforms = Object.fromEntries(['seconds','aspect','pointer','scroll','hero'].map(name=>
      [name,context.getUniformLocation(program,name)]))
    gl = context
    resize()
    root.setAttribute('data-fog','webgl')
  }
  // When WebGL is unavailable, bake three noise octaves into a small, reusable
  // spray texture. Only texture transforms and a few droplets run every frame.
  function useSpray() {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const sprite = document.createElement('canvas')
    const size = sprite.width = sprite.height = 160
    const brush = sprite.getContext('2d')
    const image = brush.createImageData(size,size)
    const field = new Float32Array(64*64)
    for (let i=0;i<field.length;i++) field[i]=Math.random()
    const mix = (a,b,t) => a+(b-a)*t*t*(3-2*t)
    function noise(u,v) {
      const i = Math.floor(u), j = Math.floor(v)
      const idx = i+j*64
      return mix(mix(field[idx],field[idx+1],u-i),
                 mix(field[idx+64],field[idx+65],u-i),v-j)
    }
    for (let j=0; j<size; j++) for (let i=0; i<size; i++) {
      const u=i/size, v=j/size
      const radius = Math.max(0,1-4*((u-.5)**2+(v-.5)**2))
      const haze = noise(u*7,v*7)*.63+noise(u*18,v*18)*.25+noise(u*45,v*45)*.12
      const offset = (j*size+i)*4
      image.data[offset]=61
      image.data[offset+1]=229
      image.data[offset+2]=164
      image.data[offset+3]=Math.max(0,haze-.2)*320*radius*radius
    }
    brush.putImageData(image,0,0)
    pixels=155000
    interval=1000/24
    const droplets = Array.from({length:60},()=>[Math.random(),Math.random(),Math.random()])
    spray = progress => {
      const w=canvas.width,h=canvas.height
      const t=elapsed, front=identity ? Math.max(0,1-progress*1.7) : 0
      ctx.clearRect(0,0,w,h)
      for (let i=0;i<10;i++) {
        const side=i%2 ? 1 : -1
        const phase=t*(.26+.012*i)+i*1.5
        const lateral=.36+.14*Math.sin(phase)+x*.03
        const lift=.6+.13*Math.cos(phase*1.35)+y*.04-progress*.22
        ctx.save()
        ctx.translate(w*(.5+side*lateral),h*(lift+(i>=8 ? -.32 : 0)))
        ctx.scale(w*.78,h*(.58+.1*Math.cos(i+phase)))
        ctx.rotate(side*phase*.47)
        ctx.globalAlpha=.12+.34*front
        ctx.drawImage(sprite,-.5,-.5,1,1)
        ctx.restore()
      }
      ctx.fillStyle='#e5ff96'
      for (const [u,v,z] of droplets) {
        const dx=(u+t*(.01+z*.018))%1
        const dy=(v+t*(.022+z*.02))%1
        const fade=Math.sin(Math.PI*dy)**2*Math.sin(Math.PI*dx*2)**2
        ctx.globalAlpha=(.25+.32*front)*fade*(.52+.48*Math.sin(t*1.7+u*80))
        ctx.fillRect(w*dx,h*(1-dy),.6+z*.43,.65+z)
      }
    }
    root.setAttribute('data-fog','canvas')
    resize()
  }
  function resize() {
    width = Math.max(1,innerWidth)
    height = Math.max(1,innerHeight)
    heroHeight = hero.offsetHeight
    if (!gl && !spray) return
    const scale = Math.min(1,Math.sqrt(pixels/(width*height)))
    canvas.width = Math.ceil(width*scale)
    canvas.height = Math.ceil(height*scale)
    gl?.viewport(0,0,canvas.width,canvas.height)
  }
  function tick(now) {
    if (!running) return
    request = requestAnimationFrame(tick)
    const dt = now-last
    if (dt < interval-1.5) return
    last = now
    elapsed += Math.min(.08,dt*.001)
    x += (pointerX-x)*.085
    y += (pointerY-y)*.085
    const distance = Math.max(0,scrollY)
    const progress = Math.min(1,distance/heroHeight)
    if (progress < 1) {
      const ambient = Math.sin(elapsed*.58)
      bridge.style.translate = (x*8+ambient*1.7)+'px '+(y*2)+'px'
      if (root.dataset.passage !== 'intro') {
        world.style.translate = (-x*6)+'px '+(y*4+progress*34)+'px'
      }
    }
    if (!gl) return spray?.(progress)
    // A slow GPU gets a smaller canvas, never a smaller or blurry DOM.
    slowFrames = dt>55 ? slowFrames+1 : Math.max(0,slowFrames-1)
    if (slowFrames>10 && pixels>80000) {
      pixels=Math.round(pixels*.58)
      interval=1000/22
      slowFrames=0
      resize()
    }
    gl.uniform1f(uniforms.seconds,elapsed)
    gl.uniform1f(uniforms.aspect,width/height)
    gl.uniform1f(uniforms.hero,identity ? Math.max(0,1-progress*1.7) : .24*(1-progress))
    gl.uniform1f(uniforms.scroll,distance/height)
    gl.uniform2f(uniforms.pointer,x,y)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  function sync() {
    const enabled = !document.hidden && !root.hasAttribute('data-still') && !reduced.matches
    if (enabled === running) return
    running = enabled
    cancelAnimationFrame(request)
    if (enabled) {
      if (!tried) {
        try { prepare() }
        catch { gl=null; root.removeAttribute('data-fog') }
      }
      last=performance.now()-interval
      request=requestAnimationFrame(tick)
    } else {
      bridge.style.translate=''
      world.style.translate=''
    }
  }
  canvas.addEventListener('webglcontextlost', e=>{
    e.preventDefault()
    gl=null
    root.removeAttribute('data-fog')
  })
  canvas.addEventListener('webglcontextrestored', ()=>{
    tried=false
    if (running) prepare()
  })
  window.addEventListener('pointermove', e=>{
    if (!running || e.pointerType==='touch') return
    pointerX = e.clientX/width*2-1
    pointerY = e.clientY/height*2-1
  },{passive:true})
  document.addEventListener('pointerleave',()=>{pointerX=pointerY=0})
  window.addEventListener('resize',resize,{passive:true})
  window.addEventListener('cs-motion',sync)
  document.addEventListener('visibilitychange',sync)
  resize()
  sync()
})()
