import * as T from '../vendor/three.module.min.js'
import { avatarProfile } from '../avatarColors.js'
import { resolveHeroKey } from '../realisticHero.js'

// Same coordinate system as portraitMask. The front projection only covers
// part of the head, so hair, ears and jaw keep their normal shading.
export function landmarks({ race, female, hood }) {
  const eye = hood ? 101 : female ? [87, 86, 93, 90][race] : [94, 94, 96, 95][race]
  const lip = hood ? 147 : female ? [127, 125, 137, 131][race] : [140, 138, 148, 141][race]
  return new T.Vector4(race === 2 ? 23 : 21, eye, race === 3 ? 26 : 18, lip)
}

export function expression(actor, kit, index) {
  const profile = avatarProfile(resolveHeroKey('', kit))
  const marks = landmarks(profile)
  const motion = new T.Vector2()
  actor.traverse((node) => {
    const mat = node.material
    if (!mat || mat.name !== 'Mat_Face') return
    const base = mat.onBeforeCompile
    const key = mat.customProgramCacheKey()
    mat.customProgramCacheKey = () => key + '-inn'
    mat.roughness = 0.79
    mat.onBeforeCompile = (shader) => {
      base(shader)
      shader.uniforms.marks = { value: marks }
      shader.uniforms.expression = { value: motion }
      // Lift the mouth corners and the cheeks on the skinned mesh. Keep
      // the centre free for the singer's independent vowel articulation.
      const uniforms = 'uniform vec4 marks; uniform vec2 expression;\n'
      shader.vertexShader =
        uniforms +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        vec2 corner=(vec2(abs(uv.x*200.-100.),uv.y*200.)-marks.zw)/vec2(16.,21.);
        float cheek=1.-smoothstep(.0,1.3,length(corner));
        transformed.y+=expression.y*cheek*.009;
        transformed.x+=expression.y*cheek*sign(uv.x-.5)*.004;`
        )
      shader.fragmentShader =
        uniforms +
        shader.fragmentShader
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
        vec2 p=vMapUv*200.-vec2(100.,0.);
        vec2 iris=p-vec2(sign(p.x)*marks.x,marks.y);
        float lid=1.-smoothstep(.62,1.14,length(iris/vec2(11.,5.)));
        vec3 skin=diffuseColor.rgb;
        float warmth=1.-smoothstep(8.,21.,length(vec2(abs(p.x)-26.,p.y-marks.y-15.)));
        skin*=vec3(1.+warmth*.15,1.-warmth*.07,1.-warmth*.09);
        vec3 closed=texture2D(map,vMapUv-vec2(0.,.036)).rgb;
        closed*=.79-.5*(1.-smoothstep(.15,1.5,abs(iris.y-1.6+.024*iris.x*iris.x)));
        diffuseColor.rgb=mix(skin,closed,lid*expression.x);
        float sparkle=1.-smoothstep(.18,1.48,length(iris+vec2(1.2,1.)));
      `
          )
          .replace(
            '#include <opaque_fragment>',
            `
        // Warm bounced light under brows, with a soft rolloff on bright skin.
        vec3 bounce=outgoingLight*.89+diffuseColor.rgb*vec3(.18,.112,.084);
        float centre=1.-smoothstep(33.,57.,length(vec2(p.x,(p.y-marks.y-10.)*.7)));
        outgoingLight=mix(outgoingLight,bounce/(1.+.44*bounce),centre);
        outgoingLight+=vec3(.24,.19,.13)*sparkle*(1.-expression.x);
        #include <opaque_fragment>`
          )
    }
  })
  const interval = 3.08 + ((index * 1.47) % 2.34)
  return (t) => {
    const age = (t + index * 1.173 + 0.5) % interval
    motion.x = 1 - T.MathUtils.smoothstep(Math.abs(age - 0.106), 0.022, 0.105)
    motion.y = (profile.race === 3 ? 0.46 : 0.81) * (0.66 + 0.34 * Math.sin(t * 1.64 + index * 2))
  }
}
