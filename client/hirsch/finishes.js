import * as T from '../vendor/three.module.min.js'

// One repeat in metres across and along the grain. A zero width denotes a
// complete motif, mapped once onto the front of a panel or the top of a rug.
export const finishes = {
  oak: [1.32, 1.94, 0.0038, 0x413b36],
  stone: [1.65, 1.65, 0.005, 0x141414],
  paving: [3.65, 3.28, 0.024, 0x57524b],
  metal: [0.86, 0.86, 0.002],
  wax: [0.23, 0.26, 0, 0x1d1b14],
  cloth: [0.84, 0.84, 0, 0x080705],
  banner: [0, 0, 0, 0x17140e],
  rug: [0, 0, 0, 0x0d0906],
  carving: [0, 0, 0.012, 0x251d16],
}

export async function surfaces(illum, contacts, footfalls, station) {
  const materials = {}
  const loader = new T.TextureLoader()
  const textures = new Map()
  await Promise.all(
    Object.entries(finishes).map(async ([name, [w, h, relief, specular]]) => {
      const file = name === 'wax' ? 'cloth' : name === 'banner' && station ? 'crest-' + station : name
      if (!textures.has(file)) textures.set(file, loader.loadAsync('./hirsch/' + file + '.webp'))
      const map = await textures.get(file)
      // Unconverted samples supply both height and colour. Decode albedo below.
      if (w) map.wrapS = map.wrapT = T.MirroredRepeatWrapping
      map.anisotropy = name === 'paving' ? 4 : 2
      const mat =
        name === 'metal'
          ? new T.MeshStandardMaterial({ roughness: 0.36, metalness: 0.56 })
          : new T.MeshPhongMaterial({ specular, shininess: name === 'paving' ? 23 : 32 })
      materials[name] = mat
      mat.map = map
      if (relief) {
        mat.bumpMap = map
        mat.bumpScale = relief
      }
      const uv = !w
        ? 'uv'
        : name === 'paving'
          ? 'hallP.xz / repeatSize + vec2(.41,.19)'
          : '(face + instanceMatrix[3].xz) / repeatSize'
      // Retain distinct tints across boards, stone courses, fabrics and metals.
      const tint =
        {
          oak: 'mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.31,.56,.13))),.36) * (.17+2.55*sampleRGB.r*sampleRGB.r)',
          stone: 'diffuseColor.rgb*(.15+1.52*sampleRGB.g*sampleRGB.g)',
          metal: 'diffuseColor.rgb*(.18+1.65*sampleRGB.r*sampleRGB.r)',
          wax: 'diffuseColor.rgb*(.82+.21*sampleRGB.g)',
          cloth: 'diffuseColor.rgb*(.12+1.46*sampleRGB.g*sampleRGB.g)',
          paving: 'sampleRGB*sampleRGB*vec3(1.65,1.94,2.1)',
        }[name] || 'sampleRGB*sampleRGB'
      mat.customProgramCacheKey = () => 'inn-' + name
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, {
          footfalls: { value: footfalls },
          illum: { value: illum },
          contacts: { value: contacts },
          repeatSize: { value: new T.Vector2(w, h) },
        })
        shader.vertexShader =
          'varying vec3 hallP; uniform vec2 repeatSize;\n' +
          shader.vertexShader.replace(
            '#include <uv_vertex>',
            `#include <uv_vertex>
          hallP=(instanceMatrix*vec4(position,1.)).xyz;
          vec3 sizeM=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          vec2 sides=abs(normal.x)>.95 ? sizeM.zy : abs(normal.y)>.95 ? sizeM.xz : sizeM.xy;
          // Cylinder sides wrap around a full circumference. Caps are planar.
          bool roundSide = length(position.xz)>.96 && abs(normal.y)<.01;
          if(roundSide) sides.x = 6.283185*sizeM.x;
          vec2 face=sides*uv;
          if(sides.x>sides.y && !roundSide) face=face.yx;
          vMapUv=${uv};
          #ifdef USE_BUMPMAP
            vBumpMapUv=vMapUv;
          #endif`
          )
        shader.fragmentShader =
          'varying vec3 hallP; uniform sampler2D illum,contacts; uniform vec3 footfalls[3];\n' +
          shader.fragmentShader.replace('#include <map_fragment>', 'vec3 sampleRGB=texture2D(map,vMapUv).rgb;').replace(
            '#include <color_fragment>',
            `#include <color_fragment>
            diffuseColor.rgb=${tint};
            vec2 floorUV=hallP.xz/32.+.5;
            vec3 lighting=texture2D(illum,floorUV).rgb;

            diffuseColor.rgb*=mix(.12+lighting*lighting*.92,vec3(1.),smoothstep(.0,1.15,hallP.y));
            ${name === 'oak' ? 'diffuseColor.rgb*=mix(1.,texture2D(contacts,floorUV).r,smoothstep(.86,.91,hallP.y)*(1.-smoothstep(1.125,1.16,hallP.y)));' : ''}
            ${
              ['oak', 'rug', 'paving'].includes(name)
                ? `
            for(int i=0;i<3;i++){
              vec2 delta=hallP.xz-footfalls[i].xz;
              diffuseColor.rgb*=.27+.73*smoothstep(.0,.44,dot(delta,delta)+hallP.y);
            }`
                : ''
            }
            diffuseColor.rgb*=1.-.44*smoothstep(4.4,8.,hallP.y);`
          )
      }
    })
  )
  return materials
}
