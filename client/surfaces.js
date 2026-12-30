import * as T from './vendor/three.module.min.js'
import { random } from './world.js'

// One repeatable linear texture. R: rough plaster and cloth, G: split wood,
// B: dressed stone, A: ripples. All wavelengths divide the tile exactly.
let pattern
export function grain() {
  if (pattern) return pattern
  const n = 256,
    rand = random(7301),
    data = new Uint8ClampedArray(n * n * 4)
  const grid = Float32Array.from({ length: n * n }, () => rand() * 2 - 1)
  function noise(x, y, w, h = w) {
    const i = Math.floor(x * w),
      j = Math.floor(y * h),
      u = x * w - i,
      v = y * h - j
    const a = i & (w - 1),
      b = (i + 1) & (w - 1),
      c = (j & (h - 1)) * n,
      d = ((j + 1) & (h - 1)) * n
    return (
      (grid[a + c] * (1 - u) + grid[b + c] * u) * (1 - v) + (grid[a + d] * (1 - u) + grid[b + d] * u) * v
    )
  }
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) / n,
      y = Math.floor(i / n) / n
    const cloud = noise(x, y, 4) * 0.43 + noise(x, y, 8) * 0.29 + noise(x, y, 16) * 0.2
    const grit =
      noise(x, y, 32) * 0.46 + noise(x, y, 64) * 0.39 + noise(x, y, 128) * 0.32 + grid[i] * 0.32
    const bend = x + 0.041 * noise(x, y, 4, 2) + 0.004 * noise(x, y, 16, 8)
    const rings = Math.sin(2 * Math.PI * 24 * bend + noise(x, y, 16, 4) * 3)
    const row = (y + 0.006 * grit) * 8,
      col = (x + 0.005 * grit) * 4 + 0.5 * (Math.floor(row) & 1)
    const u = col - Math.floor(col),
      v = row - Math.floor(row)
    const lip = Math.min(u, 1 - u, v * 0.5, (1 - v) * 0.5)
    const stone = grid[(Math.floor(col) & 3) + n * (Math.floor(row) & 7)]
    data[4 * i] = 148 + 58 * grit + 50 * cloud
    data[4 * i + 1] =
      130 + 26 * rings + 31 * grit + 43 * noise(bend, y, 128, 4) + 32 * noise(bend, y, 32, 8)
    data[4 * i + 2] =
      lip < 0.031
        ? 54 + grit * 21
        : 135 + 32 * grit + 25 * stone + 30 * cloud + (lip < 0.06 ? (v > 0.5 ? 53 : -34) : 0)
    data[4 * i + 3] = 126 + 102 * cloud + 45 * grit
  }
  pattern = new T.DataTexture(new Uint8Array(data.buffer), n, n)
  pattern.wrapS = pattern.wrapT = T.RepeatWrapping
  pattern.minFilter = T.LinearMipmapLinearFilter
  pattern.magFilter = T.LinearFilter
  pattern.generateMipmaps = true
  pattern.needsUpdate = true
  return pattern
}

export function detailMaterial() {
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: grain() }
    shader.vertexShader =
      'attribute vec3 surface; varying vec3 vSurface;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vSurface=surface;',
      )
    shader.fragmentShader =
      'uniform sampler2D grain; varying vec3 vSurface;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
     vec3 texel=texture2D(grain,vSurface.xy).rgb;
     float f=vSurface.z>2.5?1.:vSurface.z<0.5? .65+texel.r*.6 : vSurface.z<1.5? .27+texel.g*1.35 : .13+texel.b*1.54;
     diffuseColor.rgb*=mix(vec3(.82,.88,.96),vec3(1.12,1.055,1.),smoothstep(.48,1.39,f))*f;
   `,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
    totalEmissiveRadiance += step(2.5,vSurface.z)*diffuseColor.rgb*vec3(.69,.48,.27);
   `,
        )
  }
  return material
}

export function terrainDetail(material, size, border = false) {
  material.customProgramCacheKey = () => 'ground' + size
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: grain() }
    shader.uniforms.span = { value: size }
    shader.vertexShader =
      'varying vec3 crag;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ncrag=vec3(1.-normal.y,position.y,(modelMatrix*vec4(position,1.)).z);',
      )
    shader.fragmentShader = 'varying vec3 crag;\n' + shader.fragmentShader
    shader.fragmentShader =
      'uniform sampler2D grain; uniform float span;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
    vec2 p=(vMapUv-.5)*span;
    vec4 textureGrain=texture2D(grain,p*.31);
    float variation=texture2D(grain,p*.048).a-.5;
    float stone=smoothstep(.025,.19,crag.x+variation*.08);
    if(stone>.001){
      // Project bedding planes in world height, including near-vertical faces.
      float tilt=sin(.221*p.x+.13*p.y+.04*crag.y);
      float layer=crag.y+.21*p.x-.157*p.y+1.23*variation+.12*textureGrain.r+1.65*tilt;
      vec2 ledge=vec2(p.x+.67*p.y,layer*1.65);
      vec4 shale=texture2D(grain,ledge*.16);
      float bed=fract(layer*.59+.23*shale.a);
      float seam=smoothstep(.0,.084,bed)*(1.-smoothstep(.93,1.,bed));
      float crack=texture2D(grain,vec2(p.x*.122-p.y*.086,layer*.031)+variation*.078).a;
      float fissure=smoothstep(.01,.061,abs(crack-.45));
      float granite=.32*shale.r+.35*shale.a+.14*textureGrain.r+.19*crack;
      float cold=1.-smoothstep(-230.,-105.,crag.z);
      vec3 schist=mix(vec3(.048,.04,.034),vec3(.33,.282,.224),granite);
      schist=mix(schist,schist.bgr*vec3(.86,.95,1.08),cold);
      schist*= (1.-.29*(1.-seam)*smoothstep(.27,.58,crack))*(.56+.44*fissure)*(.91+.14*bed);
      schist+=vec3(.058,.055,.05)*(1.-smoothstep(.0,.05,abs(crack-.527)))*seam;
      float snow=cold*smoothstep(8.,23.,crag.y+4.*variation)*(1.-smoothstep(.07,.38,crag.x));
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(schist,vec3(.67,.75,.83),snow),stone);
    }
    diffuseColor.rgb*=(.735+.46*textureGrain.r+variation*.74)*vec3(.99,.97,1.08);
    ${border ? 'diffuseColor.a*=1.-smoothstep(.392,.499,max(abs(vMapUv.x-.5),abs(vMapUv.y-.5)));' : ''}
   `,
      )
  }
}

// Give the local avatar its own depth interval without changing its world
// position, lighting or shadow projection. Submerged parts still disappear.
export function figureMaterial(foreground = false) {
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.72,
    metalness: 0.065,
  })
  mat.customProgramCacheKey = () => (foreground ? 'traveller-pbr' : 'inhabitant-pbr')
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: grain() }
    shader.vertexShader =
      'attribute vec3 surface; varying vec3 localPoint; varying float altitude; varying float vFinish;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
      localPoint=position;
      vFinish=surface.z;
      altitude=(modelMatrix*vec4(transformed,1.)).y;
      ${foreground ? 'gl_Position.z=mix(-.91*gl_Position.w,gl_Position.z,.075);' : ''}
    `,
      )
    shader.fragmentShader =
      'uniform sampler2D grain; varying vec3 localPoint; varying float altitude; varying float vFinish;\n' +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        ${foreground ? 'if(altitude<.022)discard;' : ''}
        vec2 st = localPoint.xy+vec2(.51,-.39)*localPoint.z;
        vec4 weave=texture2D(grain,st*1.6);
        float thread=texture2D(grain,st*4.5).g;
        float isGlow=step(2.5,vFinish)*step(vFinish,3.5);
        float isMetal=step(3.5,vFinish);
        float luma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
        vec3 fabricCol=mix(vec3(luma),diffuseColor.rgb,.84)*(.26+weave.r*.82+thread*.46);
        vec3 metalCol=diffuseColor.rgb*(.78+.26*weave.a+.14*thread);
        diffuseColor.rgb=mix(mix(fabricCol,metalCol,isMetal),diffuseColor.rgb*1.12,isGlow);
      `,
        )
        .replace(
          '#include <metalnessmap_fragment>',
          `#include <metalnessmap_fragment>
        float mFlag=step(3.5,vFinish);
        metalnessFactor=mix(metalnessFactor,0.72,mFlag);
      `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
        float rGlow=step(2.5,vFinish)*step(vFinish,3.5);
        float rMetal=step(3.5,vFinish);
        float clothR=clamp(.38+.50*weave.a+.12*weave.r,.38,.90);
        roughnessFactor=mix(mix(clothR,clamp(.22+.18*weave.a,.18,.42),rMetal),0.18,rGlow);
      `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
        float eGlow=step(2.5,vFinish)*step(vFinish,3.5);
        float eMetal=step(3.5,vFinish);
        float rimF=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);
        outgoingLight += diffuseColor.rgb * (eGlow * 0.85 + eMetal * rimF * 0.28);
        ${foreground ? 'outgoingLight += diffuseColor.rgb * .22 + vec3(.062,.047,.03)*rimF;' : ''}
        #include <opaque_fragment>`,
        )
  }
  return mat
}
