import { CanvasTexture, RepeatWrapping } from 'three'

// A repeatable pulp sample. Map it in sheet coordinates so it follows the folds.
export async function paperStock(yieldTask, signal) {
  if (signal.aborted) return
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')
  let seed = 317
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
  const pixels = c.createImageData(512, 512)
  for (let j = 0; j < pixels.data.length; j += 4) {
    pixels.data[j] = random() * 255
    pixels.data[j + 1] = 128
    pixels.data[j + 2] = random() * 255
    pixels.data[j + 3] = 255
  }
  c.putImageData(pixels, 0, 0)
  for (let i = 0; i < 20000; i++) {
    if (i % 2500 === 0) {
      await yieldTask()
      if (signal.aborted) return
    }
    const x = random() * 532 - 10,
      y = random() * 532 - 10,
      a = random() * Math.PI
    const len = 2 + random() ** 3 * 14,
      u = Math.cos(a) * len,
      v = Math.sin(a) * len
    c.strokeStyle =
      random() < 0.48 ? 'rgba(225,255,160,.56)' : 'rgba(70,0,110,.47)'
    c.lineWidth = 0.48 + random() * 0.72
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(
      x + u * 0.52 + random() * 1.8,
      y + v * 0.5 - 1,
      x + u,
      y + v,
    )
    c.stroke()
  }
  const stock = new CanvasTexture(canvas)
  stock.wrapS = stock.wrapT = RepeatWrapping
  return stock
}

export const vertexShader = `
attribute float tone;
attribute vec3 bary;
attribute vec2 net;
uniform float flex, fan, bend, trim, fold;
varying vec3 P, crease, rest;
varying float lightness;
mat2 hinge(float a){
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}
void main(){
  vec3 p=position;
  float side=sign(p.y);
  float span=max(0.,abs(p.y)-.27);

  // Rotate the shoulder and wrist separately; keep the tail out of the rig.
  if(p.x> -1.6 && span>.0 && (p.x>-.75 || span>.32)){
    vec2 arm=vec2(span,p.z-.26);
    if(span>1.12){
      vec2 elbow=vec2(1.12,.43);
      arm=elbow+hinge(bend)*(arm-elbow);
    }
    arm=hinge(flex+trim*side)*arm;
    p.y=side*(.27+arm.x);
    p.z=.26+arm.y;
    p.x+=span*fan;
  }
  if(fold<1.){
    // The two halves of the diamond rise around the centre crease,
    // then the leading edges roll out as the trailing pleats gather.
    float close=smoothstep(.0,.47,fold);
    float open=smoothstep(.38,1.,fold);
    float keel=smoothstep(.12,.58,fold);
    vec3 unfolded=vec3(net,0.);
    vec2 arm=vec2(abs(net.y),0.);
    if(arm.x>.87)arm=vec2(.87,0.)+hinge(-.85*keel)*(arm-vec2(.87,0.));
    arm=hinge(close*(1.38+.12*side))*arm;
    unfolded.y=sign(net.y)*arm.x;
    unfolded.z=arm.y-.37*close;
    unfolded.x-=.49*abs(net.y)*keel;
    p=mix(unfolded,p,open);
  }
  vec4 v=modelViewMatrix*vec4(p,1.);
  rest=mix(vec3(net,0.),position,smoothstep(.3,1.,fold));
  P=v.xyz;
  crease=bary;
  lightness=mix(1.,tone,smoothstep(.38,.98,fold));
  gl_Position=projectionMatrix*v;
}`

export const fragmentShader = `
uniform float lead, haze, fold;
uniform vec3 sunDir;
uniform sampler2D stock;
varying vec3 P, crease, rest;
varying float lightness;
void main(){
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  vec3 viewDir=normalize(-P);
  float grazed=1.-max(0.,dot(n,viewDir));
  float sun=dot(n,sunDir);
  float sky=dot(n,vec3(.54,.48,.69));
  float y=abs(rest.y);
  float raised=smoothstep(.35,.98,fold);
  // Soft occlusion in the valleys and under the wing root.
  float under=exp(-5.2*abs(y-.24)-3.*abs(rest.x+.14))*(1.-smoothstep(.08,.41,rest.z));
  float seam=exp(-4.*y-2.5*abs(rest.x+.83));
  float paperShadow=smoothstep(.0,.16,.31-y)*smoothstep(-1.,-.45,rest.x)*(1.-smoothstep(.16,.58,rest.x));
  paperShadow*=smoothstep(.02,.22,.32-rest.z)*(.76+.24*sunDir.x*sign(rest.y));
  float occlusion=1.-raised*(.39*under+.24*seam+.18*paperShadow);
  float light=(.74+sun*.34+sky*.17)*lightness*occlusion;
  vec3 c;
  if(lead>.5){
    vec2 uv=(rest.xy+rest.z*vec2(.31,.73));
    vec3 pulp=texture2D(stock,uv*.55).rgb-.5;
    vec2 fibers=texture2D(stock,uv*.28).gb-.5;
    float grain=pulp.r*.094+pulp.g*.13+fibers.x*.087+fibers.y*.021;
    light+=grain*.55;
    c=mix(vec3(.28,.024,.008),vec3(.972,.145,.018),smoothstep(.17,.83,light));
    c=mix(c,vec3(1.,.50,.22),smoothstep(.76,1.45,light));
    vec3 w=max(fwidth(crease),vec3(.00001));
    vec3 b=crease/w;
    float dist=min(b.x,min(b.y,b.z));
    float edge=(1.-smoothstep(.0,1.12,dist))*smoothstep(.36,.8,fold);
    float wrap=pow(max(.0,dot(n,normalize(sunDir+viewDir))),10.);
    float through=smoothstep(.06,.77,-sun)*(.35+grazed*.65);
    float thin=smoothstep(.45,2.6,y)+.4*smoothstep(1.05,1.76,rest.x);
    c+=vec3(.36,.151,.06)*through*(.27+thin)*occlusion;
    c+=vec3(.093,.107,.093)*wrap*lightness;
    c+=vec3(.16,.15,.104)*edge*lightness;
    c+=grain*vec3(.78,.62,.55);
  }else{
    c=mix(vec3(.20,.195,.178),vec3(1.,.999,.978),smoothstep(.14,1.12,light));
  }
  gl_FragColor=vec4(mix(c,vec3(.965,.961,.945),haze),1.);
}`
