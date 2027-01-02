import { buildCourt } from './arenaScene.js'
import { recoveryAura } from './bossModels.js'
import { harbourMotion } from './harbourMotion.js'
import { townWind } from './townMotion.js'
import { townAir } from './townAir.js'
import { shopSigns } from './woodSigns.js'
import { language } from './i18n.js'
import { outdoorLights } from './outdoorLights.js'
import { encounterProp } from './encounterProps.js'
import { encounterModel, encounterRevision } from './encounterModels.js'
import { stormSequence, weatherScenery } from './weatherScenery.js'
import { precipitation } from './precipitation.js'
import { clearShot } from './cover.js'
import { monsterFalls } from './monsterFalls.js'
import { cellVisible } from './cells.js'
import { martialFX } from './martialFX.js'
import { arts } from './martial.js'
import { eliteScale } from './combat.js'
import { fellTree, obscuresPlayer } from './treeGrowth.js'
import { streetLife } from './streetLife.js'
import { resourceInstances } from './resourceInstances.js'
import { diagnostics, performanceMeter } from './performanceMeter.js'
import { wildPlants } from './wildPlants.js'
import { meadowLod } from './meadowLod.js'
import { creatureView, applyDetail, animateCreature, shadowCadence } from './creatureDetail.js'
import { lowQuality, updateRunes } from './quality.js'
import { activityTime } from './activity.js'
import { activityPose, ramp } from './activityPose.js'
import { footprints } from './footprints.js'
import { stride } from './locomotion.js'
import { ORIGIN, piers, streamBridges } from './land.js'
import { flightPose } from './skyDragon.js'
import { seatPhase, seatHeight } from './mounts.js'
import { fishingFloat } from './fishingFloat.js'
import { firstPerson } from './firstPerson.js'
import { ground, altitude, leap, leapPhase } from './relief.js'
import { insideField } from './elements.js'
import { landscape } from './hills.js'
import { orientation, framing } from './camera.js'
import { atmosphere } from './horizon.js'
import { createWorldBorder } from './worldBorder.js'
import { grain, figureMaterial } from './surfaces.js'
import { dressElite, releaseElite } from './eliteModels.js'
import { shorePose, shoreHeight } from './shorePose.js'
import { deckHeight } from './bridgeProfile.js'
import { biome, swimming } from './land.js'
import { weatherMagic } from './weatherMagic.js'
import { counterColors, maneuver } from './counterFX.js'
import { warnings } from './hazards.js'
import { activated } from './labyrinth.js'
import { friendly, redPlayer } from './cooperation.js'
import { inFront } from './facing.js'
import { depthAt, species } from './depths.js'
import { millRace } from './millRace.js'
import * as T from './vendor/three.module.min.js'
import { townScenery } from './lichtfurtStreet.js'
import { streetscape } from './pavement.js'
import { darkness, burning, hour } from './exploration.js'
import { realisticHero, isRealisticReady, avatarRevision } from './realisticHero.js'
import { realisticPropKey, realisticProp } from './realisticWorld.js'
import { beastKeyFor } from './beasts.js'
import { foeReady, releaseFoeShot, releaseVolley } from './foes.js'
import { bridgeViews } from './bridgeViews.js'
import { updateWindowLights } from './windowLights.js'
import { auraTexture, sorcery } from './sorcery.js'
import { instructorStyles, practiceModel } from './martialGrounds3d.js'
import { residentRevision, residentModel } from './residents3d.js'
import { traders } from './quests.js'
import { plot, objects, BRIDGES, localObjects } from './world.js'
import { rideDeck, wavePose } from './vessels.js'
import { boatWearStage, launchSpot } from './boats.js'
import { woodlandPools } from './ponds.js'
import { breakers } from './surf.js'
import { scree } from './scree.js'
import { hillsideWater } from './brooks.js'
import { createFishSchool } from './fish.js'
import { forestFlight } from './songbirds.js'
import { meadowWind } from './undergrowth.js'
import {
  eyeLevel,
  houseInterior,
  storyProp,
  jetty,
  fishingBoat,
  harbourBuoy,
  privateBoat,
  vault,
  model,
  meadow,
  hero,
  animal,
  crystal,
  bridgeModel,
  streamBridgeModel,
} from './models.js'

export function createView(canvas) {
  const quick = lowQuality()
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !quick,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.09
  renderer.shadowMap.enabled = !quick
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.PCFShadowMap
  let meter = performanceMeter(renderer)
  const scene = new T.Scene(),
    overview = new T.OrthographicCamera(-16, 16, 9, -9, 0.1, 180),
    lens = new T.PerspectiveCamera(),
    horizon = atmosphere(scene)
  let axes, frame, hands
  const orient = (v) => {
    axes = v
  }
  let width,
    height,
    scale,
    zoom = 1,
    low = quick
  function resize() {
    width = innerWidth
    height = innerHeight
    scale = zoom * Math.min(width / 24, height / 16.8)
    renderer.setPixelRatio(low ? Math.min(1, 1024 / width) : Math.min(devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    Object.assign(overview, {
      left: -width / (2 * scale),
      right: width / (2 * scale),
      top: height / (2 * scale),
      bottom: -height / (2 * scale),
    })
    overview.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  const hiddenPoint = { x: -Infinity, y: -Infinity, scale: 0 }
  const structures = []
  function local(x, z, h = 0) {
    if (!frame) return hiddenPoint
    h += ground(x, z)
    const point = frame.project(x, z, h)
    if (!frame.perspective || !point.scale || point.x < -120 || point.x > width + 120) return point
    // At low angles a distant sign or click target must not show through a house.
    const dx = x - frame.x,
      dz = z - frame.z,
      length = dx * dx + dz * dz
    const reach = Math.sqrt(length)
    for (let d = 0.6; d < Math.min(reach, frame.range); d += 0.9) {
      const f = d / reach
      if (ground(x - dx * f, z - dz * f) > h + (frame.y - h) * f + 0.12) return hiddenPoint
    }
    for (const { o, height } of structures) {
      const vx = o.x - frame.x,
        vz = o.z - frame.z
      const u = (vx * dx + vz * dz) / length
      if (u <= 0 || u >= 1 || frame.y + u * (h - frame.y) > height) continue
      if ((x - o.x) ** 2 + (z - o.z) ** 2 < (o.r + 0.4) ** 2) continue
      if ((vx - u * dx) ** 2 + (vz - u * dz) ** 2 < o.r ** 2) return hiddenPoint
    }
    return point
  }
  const world = (x, y) => frame?.world(x, y) ?? null
  const sun = new T.DirectionalLight(0xffe6be, 2.38)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, near: 1, far: 110 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.00039
  sun.shadow.normalBias = 0.036
  const hemisphere = new T.HemisphereLight(0xfff9ff, 0xd4bac8, 1.76)
  const lighting = outdoorLights(scene)
  const { torch, lamps: lampLights, hearth } = lighting
  scene.add(sun, sun.target, hemisphere)
  let chamber, currentFloor
  scene.background = new T.Color(0x466635)
  const land = landscape(scene)
  // Signed distance to the nearest bank, sampled from the same world data as movement.
  const shores = new T.TextureLoader().load('./art/water.png')
  shores.generateMipmaps = false
  shores.minFilter = T.LinearFilter
  const time = { value: 0 }
  const water = new T.Mesh(
    new T.PlaneGeometry(1152, 1152),
    new T.ShaderMaterial({
      fog: true,
      uniforms: {
        ...T.UniformsUtils.clone(T.UniformsLib.fog),
        time,
        grain: { value: grain() },
        daylight: { value: 1 },
        shores: { value: shores },
      },
      vertexShader: `varying vec2 coord;
        #include <fog_pars_vertex>
        void main(){coord=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `varying vec2 coord;
    #include <fog_pars_fragment>
    uniform sampler2D shores;
    uniform float time,daylight; uniform sampler2D grain;
    void main(){
      float d=(texture2D(shores,coord).r*255.-128.)/18.;
      if(d<-.036)discard;
      vec2 p=coord*1152.-576.;
      vec2 flow=vec2(.044,-.087)*time;
      vec2 bend=texture2D(grain,p*.14+flow*.29).aa-.5;
      float w=texture2D(grain,p*vec2(.098,.32)+flow+bend*.085).a;
      float crossWave=texture2D(grain,p*vec2(.13,.41)-flow*.62).a;
      float crest=w*.62+crossWave*.38;
      vec3 deep=vec3(.014,.073,.131),shoal=vec3(.061,.368,.321);
      vec3 c=mix(shoal,deep,smoothstep(.04,4.91,d+bend.x));
      c*=.53+.9*crest+.19*bend.x;
      float foam=smoothstep(.76,.994,cos(d*11.-time*2.7+3.7*bend.x)) * (1.-smoothstep(.0,.8,d));
      c+=vec3(.44,.67,.67)*(foam*.31+smoothstep(.55,.78,crest)*.45+.4*(1.-smoothstep(.0,.15,d)));
      c+=vec3(1.,.87,.6)*smoothstep(.681,.761,crest)*1.25;
      gl_FragColor=vec4(c*daylight,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`,
    }),
  )
  water.rotation.x = -Math.PI / 2
  water.position.set(ORIGIN, 0.026, ORIGIN)
  scene.add(water)
  const pools = woodlandPools(scene, water.material.uniforms)
  const surf = breakers(scene, water.material.uniforms)
  const stones = scree(scene)
  let pond
  const brooks = hillsideWater(scene, water.material.uniforms)
  const mill = millRace(water.material.uniforms)
  scene.add(mill)
  const worldBorder = createWorldBorder(scene, time, water.material.uniforms.grain.value)
  const float = fishingFloat(scene)
  const syncBridges = bridgeViews(scene, [
    ...BRIDGES.map((z) => ({ classic: bridgeModel(z) })),
    ...streamBridges.map((b) => ({ classic: streamBridgeModel(b), stream: b })),
  ])
  const harbour = harbourMotion(scene, piers, fishingBoat(), harbourBuoy())
  scene.add(jetty())
  const fishSchool = createFishSchool(scene, lowQuality())
  const shower = precipitation(scene)
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion)')
  const fly = forestFlight(scene)
  let songbirds
  const vessels = new Map()
  for (const p of piers.slice(1)) {
    const dock = jetty()
    dock.position.set(p.x, 0, p.z)
    scene.add(dock)
  }
  const glowTex = auraTexture()
  const scenery = weatherScenery(scene, glowTex), storm = stormSequence()
  const pollen = []
  let martial, recovery
  const preparations = new Map(), stances = new Map(), disruptions = new Map()
  const actors = new Map()
  let flightHeight = 0
  const magic = sorcery(scene, glowTex, (id) => actors.get(id)?.position, actors)
  function glow(color, size, x, y, z) {
    const m = new T.Sprite(
      new T.SpriteMaterial({
        map: glowTex,
        color,
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    )
    m.position.set(x, y, z)
    m.scale.setScalar(size)
    scene.add(m)
    return m
  }
  const lampGlows = objects
    .filter((o) => o.type === 'lamp')
    .map((o) => {
      const gx = o.x + 0.56 * Math.cos(o.a || 0)
      const gz = o.z - 0.56 * Math.sin(o.a || 0)
      const gy = altitude(o) + 2.56
      const sprite = glow(0xffa718, 2.6, gx, gy, gz)
      sprite.visible = false
      return { o, sprite, x: gx, y: gy, z: gz }
    })
  const airEffects = townAir(scene)
  const namesOnWood = shopSigns(scene)
  const shopkeepers = new Map()
  for (const { x, z, id, color } of traders) {
    const n = hero('npc', color, undefined, id)
    n.position.set(x, ground(x,z), z)
    n.rotation.y = -0.83
    scene.add(n)
    shopkeepers.set(id, n)
  }
  function ring(r, color) {
    const m = new T.Mesh(
      new T.RingGeometry(r - 0.042, r, 64),
      new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false, opacity: 0.91 }),
    )
    m.rotation.x = -Math.PI / 2
    m.conform = (o, radius = 1) => {
      m.position.set(o.x, 0, o.z)
      m.scale.set(radius, radius, 1)
      const pos = m.geometry.attributes.position
      for (let i = 0; i < pos.count; i++)
        pos.setZ(i, 0.085 + ground(o.x + pos.getX(i) * radius, o.z - pos.getY(i) * radius))
      pos.needsUpdate = true
    }
    m.position.y = 0.08
    scene.add(m)
    return m
  }
  const showTrack = footprints(scene)
  const boundary = ring(1, 0xfee3a3)
  const selection = ring(0.82, 0xffdb82),
    route = ring(0.36, 0xfff4b4),
    site = ring(1, 0x68ffbe),
    focus = ring(0.92, 0xffe699)
  const props = new Map(),
    chunks = new Map()
  const falls = monsterFalls(scene, glowTex, removeActor)
  function removeActor(m) {
    m.removeFromParent()
    // Skinning textures belong to one instance, geometry and maps to the template.
    m.disposeFoe?.()
    m.disposeAvatar?.()
    m.traverse((part) => {
      part.skeleton?.dispose()
      part.disposeTack?.()
    })
    releaseElite(m)
    if (m.telegraph) {
      m.telegraph.geometry.dispose()
      m.telegraph.material.dispose()
    }
  }
  function removeProp(m) {
    if (m.disposeAvatar) return removeActor(m)
    scene.remove(m)
    m.flame?.material.dispose()
    m.grain?.dispose()
    m.letters?.dispose()
  }
  // Keep the merchant in place as their body, clothing and props arrive.
  function refreshStaff(previous, id) {
    const revision = residentRevision(id)
    if (!revision || previous.revision === revision) return previous
    const model = residentModel(id)
    model.revision = revision
    model.position.copy(previous.position)
    model.rotation.copy(previous.rotation)
    model.speech = previous.speech
    previous.parent.add(model)
    removeActor(previous)
    return model
  }
  const foreground = figureMaterial(true)
  const outlaw = figureMaterial()
  outlaw.color.setRGB(1, 0.2, 0.16)
  outlaw.emissive.setHex(0x720b0b)
  const veiled = figureMaterial(true)
  veiled.color.setHex(0x86cff8)
  veiled.transparent = true
  veiled.opacity = 0.38
  veiled.depthWrite = false
  const silhouette = new T.MeshStandardMaterial({ color: 0x86cff8, transparent: true, opacity: 0.38, depthWrite: false })
  const faint = new T.MeshLambertMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.074,
    depthWrite: false,
    side: T.FrontSide,
  })
  // Keep the selected trunk identifiable when its canopy would otherwise hide the player.
  const selectedTrunk = faint.clone()
  selectedTrunk.opacity = 0.67
  const fadedCrowns = new Map()
  function dimLeaves(material) {
    if (!fadedCrowns.has(material)) {
      const faded = material.clone()
      Object.assign(faded, {
        transparent: true,
        opacity: 0.27,
        alphaTest: 0.105,
        depthWrite: false,
        forceSinglePass: true,
        onBeforeCompile: material.onBeforeCompile,
      })
      fadedCrowns.set(material, faded)
    }
    return fadedCrowns.get(material)
  }
  const shadows = new T.MeshBasicMaterial({
    color: 0x160d17,
    map: glowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.85,
  })
  // One instanced draw for diffuse contact shadows, also on touch devices.
  const contact = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shadows, 512)
  const placement = new T.Matrix4()
  const footprint = {
    tree: 4.7,
    rock: 3.3,
    inn: 12,
    venue: 12,
    sign: 1,
    relic: 4,
    house: 12,
    palace: 21,
    district: 10,
    hall: 11,
    fountain: 5,
    parterre: 6,
    seat: 3,
    stall: 7,
    well: 6.5,
    lamp: 2.5,
    fence: 3.2,
    tailor: 7,
    mill: 8,
    farm: 10,
    barn: 10,
    rail: 2,
    wheat: 2,
    herb: 1.55,
    watch: 6,
    cache: 2.1,
    portal: 6,
  }
  contact.frustumCulled = false
  contact.renderOrder = -1
  scene.add(contact)
  const ripple = new T.RingGeometry(0.956, 1, 48)
  const foam = new T.MeshBasicMaterial({
    color: 0xc2fff8,
    transparent: true,
    opacity: 0.64,
    depthWrite: false,
  })
  const bead = new T.SphereGeometry(0.041, 5, 4)
  function makeWake(m) {
    m.wake = new T.Group()
    m.add(m.wake)
    for (let i = 0; i < 2; i++) {
      const crest = new T.Mesh(ripple, foam)
      crest.rotation.x = -Math.PI / 2
      m.wake.add(crest)
    }
    for (let i = 0; i < 14; i++) m.wake.add(new T.Mesh(bead, foam))
  }
  function wake(m) {
    const size = m.swim + 0.68 * m.wade
    if (!m.wake && size > 0.02) makeWake(m)
    if (!m.wake) return
    m.wake.visible = size > 0.02
    m.wake.scale.set(size, size / m.scale.y, size)
    m.wake.children.forEach((v, i) => {
      const f = (m.stroke / (2 * Math.PI) + i * 0.5) % 1
      if (i < 2) {
        v.position.set(0, 0.053, -f * m.walk * 0.78)
        v.scale.set(0.49 + f * 0.79, 0.58 + f * 0.83, 1)
      } else {
        const age = (f + i * 0.091) % 1
        v.visible = m.walk > 0.1 && age < 0.64
        v.position.set(
          (i % 2 ? -1 : 1) * (0.59 + age * 0.88),
          0.047 + age * (0.65 - age) * 1.95,
          0.49 - age * 1.76 - i * 0.041,
        )
        v.scale.setScalar(0.45 + m.walk * (1 - age))
      }
    })
  }
  const shade = new T.PlaneGeometry(2.51, 1.98)
  const refreshShadows = shadowCadence()
  let shadowTime = -1,
    shadowRegion,
    dust = []
  for (let i = 0; i < 75; i++) {
    const leaf = new T.Mesh(
      new T.OctahedronGeometry(0.037 + Math.random() * 0.038),
      new T.MeshBasicMaterial({ color: [0xffdb65, 0xffa938, 0xf9efaa][i % 3] }),
    )
    leaf.scale.y = 0.39
    dust.push(leaf)
    scene.add(leaf)
  }
  const showStreets = streetscape(scene)
  const showTowns = townScenery(scene)
  const vegetation = wildPlants(scene)
  const fields = meadowLod(scene, chunks, meadow, showStreets)
  const creatures = creatureView()
  const resources = resourceInstances(scene)
  const pets = streetLife(scene)
  const showElements = weatherMagic(scene, shores, glowTex, lighting.blaze)
  const showWarnings = warnings(scene)
  let interior, roomKey, vignette, extra, stageKey, apparition
  function storyStage(stage,p,t){
    const key=stage && stage.actor+'/'+stage.prop+'/'+stage.x
    if(key!==stageKey){
      if(extra)removeActor(extra)
      vignette?.removeFromParent()
      extra=vignette=null
      stageKey=key
      if(stage?.prop){
        vignette=storyProp(stage.prop)
        const x=stage.x+1.6
        vignette.position.set(x,ground(x,stage.z),stage.z)
        scene.add(vignette)
      }
    }
    if(!stage?.shadow&&apparition){removeActor(apparition);apparition=null}
    if(stage?.shadow){
      if(!apparition&&foeReady('astralLord')){
        apparition=animal('astralLord')
        scene.add(apparition)
      }
      if(apparition){
        const x=stage.x-3.4,z=stage.z-1.4
        apparition.position.set(x,ground(x,z)+1.55+0.22*Math.sin(t*2),z)
        apparition.rotation.y=Math.atan2(p.x-x,p.z-z)
        apparition.animate(t,0,Math.max(0,Math.sin(t*3)),false,0,0,0,false,0)
      }
    }
    if(!stage)return
    if(!extra){
      extra=residentModel(stage.actor)
      if(!extra)return
      extra.position.set(stage.x,ground(stage.x,stage.z),stage.z)
      scene.add(extra)
    }
    extra.rotation.y=Math.atan2(p.x-stage.x,p.z-stage.z)
    extra.animate(t,0,0)
  }
  function disposeInterior(group) {
    if (!group) return
    scene.remove(group)
    if (group.release) return group.release()
    if (group.attendant) removeActor(group.attendant)
    for (const guest of group.patrons || []) removeActor(guest)
  }
  async function furnishInn(room, light, placeholder) {
    const { buildInn } = await import('./hirsch/room.js')
    if (interior !== placeholder) return
    const next = await buildInn(room.station ?? 0, room.venue, light)
    // The player can leave, or even enter the same inn again, while models load.
    if (interior !== placeholder) return next.release()
    next.position.x = room.x
    disposeInterior(placeholder)
    interior = next
    scene.add(next)
    renderer.shadowMap.needsUpdate = true
  }
  function sync(state, p, t, target, outside, base) {
    const gust = townWind(t, state.weather, state.climate)
    const windAngle = (state.climate?.angle ?? 90)*Math.PI/180
    airEffects.begin(low)
    const cameraDepth = axes.depth(frame.x - p.x, frame.z - p.z)
    for (const mote of pollen) mote.visible = false
    syncBridges(state.crossings,outside?p:null)
    storyStage(state.voyage?.stage,p,t)
    const room=state.me.room
    const light=room&&state.voyage?.ending===2&&(room.kind==='inn'||state.homes.some(h=>h.id===room.id&&h.owner===state.me.id))
    const key = JSON.stringify([room,light])
    if (key !== roomKey) {
      disposeInterior(interior)
      roomKey = key
      interior = room ? houseInterior(light?{...room,keepsake:true}:room) : null
      if (interior) scene.add(interior)
      if (room?.venue && room.kind === 'inn')
        furnishInn(room, light, interior).catch(error => console.warn('Gaststube', error))
    }
    interior?.updateRoom(frame, t, low, state.innBeat, room?.kind === 'inn' ? 1 - darkness(state.now) : 1, 0, p)
    if (interior?.attendant) {
      const clerk = refreshStaff(interior.attendant, interior.staffId)
      interior.attendant = clerk
      const angle = Math.atan2(p.x - clerk.position.x - interior.position.x, p.z - clerk.position.z)
      clerk.rotation.y += (Math.max(-1.1, Math.min(1.1, angle)) - clerk.rotation.y) * 0.1
      clerk.animate(t, 0, 0)
    }
    showElements(state, p, t)
    const closest = state.fires.reduce(
      (a, b) => (!a || Math.hypot(p.x - b.x, p.z - b.z) < Math.hypot(p.x - a.x, p.z - a.z) ? b : a),
      null,
    )
    hearth.visible = !!closest
    if (closest) {
      hearth.position.set(closest.x, altitude(closest) + 1.35, closest.z)
      hearth.intensity = 8 + Math.sin(9 * t) + Math.cos(17 * t)
    }
    let motes = 0
    const clue = state.herbClue
    const keep = new Set()
    structures.length = 0
    contact.count = 0
    for (const o of [
      ...localObjects(
        p,
        frame.perspective ? frame.range + 10 : Math.hypot(width, height / axes.sin) / (2 * scale) + 13,
      ),
      ...state.loot,
      ...state.fires,
      ...state.homes,
    ]) {
      const lateral = axes.horizontal(o.x - p.x, o.z - p.z),
        dz = axes.depth(o.x - p.x, o.z - p.z)
      if (frame.perspective) {
        const side = (width * 0.5) / frame.focal
        if (
          Math.hypot(lateral, dz) > frame.range + 8 ||
          dz > frame.distance * axes.cos + 9 ||
          Math.abs(lateral) > (frame.distance - dz * axes.cos + 10) * side + 9
        )
          continue
      } else if (
        Math.abs(lateral) > width / (2 * scale) + 7 ||
        Math.abs(dz) > height / (scale * 2 * axes.sin) + 12
      )
        continue
      if (o.type === 'peak' || o.type === 'piazza' || o.type === 'abutment') continue
      if ((o.gate || o.type === 'rescueOrder') && !cellVisible(state, o)) continue
      if (['wheat', 'herb', 'cache'].includes(o.type) && state.spent.includes(o.id)) continue
      keep.add(o.id)
      const cut =
        o.type === 'tree' && state.spent.includes(o.id) && !state.blazes.some((b) => b.id === o.id)
      const fall = cut && state.timber[o.id]
      const stump = cut && (!fall || state.now - fall.at >= 3200)
      const style = stump
        ? 'stump'
        : o.type === 'seal' && activated(state.me, depthAt(o).x, o.index)
          ? 9
          : o.style
      const depleted = o.type === 'rock' && state.spent.includes(o.id)
      const r3dKey = realisticPropKey(o)
      const r3dTag = r3dKey || ''
      let m = props.get(o.id)
      if (
        !m ||
        m.style !== style ||
        (o.type === 'sign' && m.signLanguage !== language()) ||
        m.depleted !== depleted ||
        m.decor !== o.decor ||
        m.wear !== o.wear ||
        m.size !== o.size ||
        (o.type === 'brazier' && m.campUntil !== o.until) ||
        (m.r3dTag || '') !== r3dTag
      ) {
        if (m) removeProp(m)
        if (o.type === 'loot' && o.eventId) {
          m = crystal()
          m.position.set(o.x, 1, o.z)
          m.scale.setScalar(0.68)
        } else if (r3dKey) {
          m = realisticProp(r3dKey, o) || model(o)
        } else m = model(stump ? { ...o, type: 'stump' } : depleted ? { ...o, depleted } : style === o.style ? o : { ...o, style })
        if (o.type === 'brazier' || m.signal) {
          const flame = glow(m.signal ? 0xffcb45 : 0xff9233, 2.4, 0, m.signal || (o.until ? 0.48 : 0.73), 0)
          m.add(flame)
          m.flame = flame
          m.glowSize = m.signal ? 6 : o.until ? 2.45 : 3.65
          m.campUntil = o.until
        }
        m.base = m.material
        if (m.leaves) m.canopy = m.leaves.material
        m.depleted = depleted
        m.decor = o.decor
        m.wear = o.wear
        m.size = o.size
        m.style = style
        if (o.type === 'sign') m.signLanguage = language()
        m.r3dTag = r3dTag
        m.position.y += altitude(o)
        props.set(o.id, m)
        if (o.type !== 'tree' && o.type !== 'rock') scene.add(m)
      }
      if (o.type === 'herb') {
        m.rotation.z = 0
        if (clue?.level >= 60 && clue.until > state.now && (clue.id==='all' || clue.id===o.plant) &&
            (o.x-p.x)**2 + (o.z-p.z)**2 <= 64 && clearShot(state,p,o)) {
          const phase = t*2.7 + o.x*4 + o.z
          m.rotation.z = 0.095*Math.sin(phase)
          // Small shared pool, depth tested even when a roof is hidden.
          const u = (t*0.52 + Math.abs(o.x+o.z))%1
          if (u < 0.7 && motes < (low ? 3 : 7)) {
            const mote = pollen[motes++] ??= glow(0xffedac,0.2,0,0,0)
            mote.visible = true
            mote.material.opacity = 0.86*Math.sin(u*Math.PI/0.7)
            mote.position.set(o.x+0.12*Math.cos(phase),altitude(o)+0.4+u,o.z+0.11*Math.sin(phase))
          }
        }
      }
      if (o.type === 'loot' && o.eventId) {
        m.rotation.y = t * 1.45
        m.position.y = altitude(o) + 1 + 0.14 * Math.sin(t * 2.7)
      }
      if (m.flame) {
        const flicker = 0.12 * Math.sin(13 * t) + 0.06 * Math.cos(21 * t)
        m.flame.scale.setScalar(m.glowSize + 1.4 * flicker)
      }
      m.updateFire?.(t)
      m.updateWater?.(t, low)
      if (fall && !stump) {
        m.started ??= t - (state.now - fall.at) / 1000
        fellTree(m, fall.angle, Math.max(0, t - m.started), altitude(o))
      }
      // Distant roofs retain their finish. Cull small fittings as one piece.
      if (m.fittings) {
        const radius = (low ? 23 : 36) + (m.fittings.visible ? 3 : 0)
        m.fittings.visible = lateral * lateral + dz * dz < radius * radius
      }
      if (m.updateTown && m.fittings.visible && m.visible) m.updateTown(t)
      m.setHour?.(hour(state.now))
      if (m.rotor)
        m.rotor.rotation.z = t * (state.weather === 'wind' || state.weather === 'storm' ? 1.3 : 0.56)
      if (['peak', 'beacon', 'mill', 'arch', 'lodge', 'standard', 'watch', 'stake', 'tower', 'keep', 'drowHouse', 'ruin',
        'relic', 'stoneCircle', 'statue', 'wreck', 'oakShrine', 'obelisk', 'lanternPost'].includes(o.type)) {
        const width = o.type === 'arch' ? 4.5 : o.r
        const reach = m.structureHeight ? m.structureHeight * axes.cos / Math.max(.05,axes.sin) + width : 11
        const above = flightHeight && base + flightHeight >= altitude(o) + (m.structureHeight ?? 11)
        const hide = !above && !axes.eyes && dz > 0 && dz < reach && Math.abs(lateral) < width + 1
        if (m.isRealistic3d) m.visible = !hide
        else m.material = hide ? faint : m.base
        if (m.rotor) m.rotor.visible = !hide
      }
      const inn =
          ['venue', 'district', 'palace', 'tailor', 'hall'].includes(o.type) ||
          o.type === 'farm' ||
          o.type === 'barn' ||
          o.type === 'house' ||
          o.type === 'inn',
        tree = o.type === 'tree',
        stall = o.type === 'stall'
      if (inn || tree || stall || o.type === 'well' || o.type === 'portal' || o.type === 'cellGate') {
        const r = inn ? (o.parcel ? Math.abs(axes.c)*o.hx+Math.abs(axes.s)*o.hz+.52 : o.type === 'palace' ? 7.3 : 4.6) : stall ? 2.34 : m.updateGate ? 3.9 : 1.55
        const height = m.structureHeight ?? (inn ? (o.type === 'palace' ? 14 : o.type === 'hall' ? 11 : 8.6) : 4)
        // Ground-level occlusion used to hide a whole building even when
        // the rider could see its roof from above.
        const above = flightHeight && !tree && (base + flightHeight >= altitude(o) + height ||
          (inn && Math.abs(p.x-o.x) < (o.hx || o.r) && Math.abs(p.z-o.z) < (o.hz || o.r)))
        const hidden = !above && !axes.eyes && !cut && (tree
          ? obscuresPlayer(m, lateral, dz, base, cameraDepth, frame.y)
          : dz > -0.3 && dz < (height * axes.cos) / Math.max(.05,axes.sin) + r && Math.abs(lateral) < r)
        if (frame.perspective && !hidden && inn && o.r)
          structures.push({ o, height: height + altitude(o) })
        const activeTree = tree && hidden && target?.id === o.id && Math.hypot(lateral, dz) < o.r + 2.45
        if (m.isRealistic3d) {
          m.visible = !hidden
        } else {
          m.material = hidden
            ? activeTree && (Math.abs(lateral) > 1.05 || dz < -0.55)
              ? selectedTrunk
              : faint
            : m.base
        }
        if (m.leaves) {
          m.leaves.visible = !hidden || activeTree
          m.leaves.material = activeTree ? dimLeaves(m.canopy) : m.canopy
        }
      }
      if (m.leaves) {
        const gust = state.fields?.some((f) => f.key === 'vortex' && insideField(f, o))
        const wind = gust
          ? 0.24
          : state.weather === 'storm'
            ? 0.046
            : state.weather === 'wind'
              ? 0.033
              : 0.012
        // Limit the displacement of high crowns in storms and vortices.
        const lean = wind * (7 * o.s / m.treeHeight) * Math.sin(t * 1.52 + o.x * 0.54 + o.z * 0.17)
        m.leaves.rotation.z = -lean*Math.sin(windAngle)
        m.leaves.rotation.x = lean*Math.cos(windAngle)
      }
      if (tree || o.type === 'rock') resources.add(m, cut)
      m.updateGate?.(t)
      m.updateCell?.(t, state.spent.includes(o.id))
      if (outside && m.visible && (m.vent || m.hearth)) airEffects.add(m, lateral*lateral + dz*dz)
      if (m.visible && m.fittings?.visible && m.fittings.board) namesOnWood.add(m.fittings)
      if (m.door) resources.addDoor(m)
      const diameter = footprint[o.type] * (o.s || 1) * (cut ? 0.42 : 1)
      if (diameter && contact.count < contact.instanceMatrix.count) {
        placement.makeScale(diameter, 1, diameter * 0.82).setPosition(o.x, altitude(o) + 0.019, o.z)
        contact.setMatrixAt(contact.count++, placement)
      }
    }
    airEffects.finish(t, gust, state.climate)
    namesOnWood.finish()
    pets(outside ? p : null, t, contact, placement)
    contact.instanceMatrix.needsUpdate = true
    for (const [k, m] of props)
      if (!keep.has(k)) {
        removeProp(m)
        props.delete(k)
      }
    const keepVessels = new Set()
    if (!p.room && !depthAt(p)) {
      for (const b of state.boats || []) {
        if (Math.hypot(b.x - p.x, b.z - p.z) > frame.range + 16) continue
        keepVessels.add(b.id)
        const stage = boatWearStage(b)
        const key = `${b.size}:${stage}:${b.sailColor}:${b.sailAccent}:${b.sailPattern}`
        let m = vessels.get(b.id)
        if (!m || m.vesselKey !== key) {
          if (m) {
            scene.remove(m)
            m.flame?.material.dispose()
          }
          m = privateBoat(b)
          m.vesselKey = key
          vessels.set(b.id, m)
          scene.add(m)
        }
        wavePose(m, b, stage, t)
        const hot = b.burning > state.now
        if (hot && !m.flame) {
          const fl = glow(0xff6b22, 5.2, 0, 1.35, 0)
          m.add(fl)
          m.flame = fl
        } else if (!hot && m.flame) {
          m.remove(m.flame)
          m.flame.material.dispose()
          m.flame = null
        }
        if (m.flame) {
          const flicker = 0.16 * Math.sin(14 * t + b.x) + 0.08 * Math.cos(23 * t)
          m.flame.scale.setScalar(5.4 + 2.8 * flicker)
        }
      }
    }
    for (const [k, m] of vessels)
      if (!keepVessels.has(k)) {
        scene.remove(m)
        m.flame?.material.dispose()
        vessels.delete(k)
      }
  }
  let lastRemoteClock
  let court, courtId
  function draw(state, p, t, dt, goal, hover, planning, clock = state.now, remoteClock = clock, editor) {
    if (meter) renderer.info.reset()
    // A long frame caps the local simulation step, but remote walkers may
    // have advanced further. Measure their speed on the playback clock.
    const residentDt = Math.max(dt, (remoteClock - (lastRemoteClock ?? remoteClock)) / 1000)
    lastRemoteClock = remoteClock
    const boatPlan = planning === 'boat'
    const boatSpot = boatPlan ? launchSpot(state.me, state.ice, state.boats) : null
    site.visible =
      !!planning &&
      !p.room &&
      !depthAt(p) &&
      (boatPlan ? state.boatProblem !== undefined && !!boatSpot : state.buildProblem !== undefined)
    if (site.visible) {
      if (boatPlan) {
        site.conform(boatSpot, 1.65)
        site.material.color.set(state.boatProblem ? 0xff5945 : 0x68ffbe)
      } else {
        const h = plot(state.me)
        site.conform(h, h.r)
        site.material.color.set(state.buildProblem ? 0xff5945 : 0x68ffbe)
      }
    }
    const roomId=state.duel?.court ?? state.league?.preview
    if(roomId!==courtId) {
      if(court){ scene.remove(court); court.release() }
      courtId=roomId
      court=roomId==null ? null : buildCourt(roomId)
      if(court) scene.add(court)
    }
    const arena=state.duel?.court!=null
    if(court) {
      court.visible=arena
      if (arena) {
        court.update(clock - state.duel.start)
        court.follow(p, axes)
      }
    }
    const underground = depthAt(p),
      raid=state.worldEvent,
      nearbyRaid=raid?.centre && !raid.arrival && !p.room && !underground && Math.hypot(p.x-raid.centre.x,p.z-raid.centre.z)<32 ? raid.kind : '',
      night = p.room || arena ? 0 : darkness(state.now),
      lit = burning(state.me, state.now)
    const range = arena ? 105 : p.room ? 30 : underground ? (lit ? 20 : 12) : 48 - night * (lit ? 18 : 35)
    const standing = state.innSeat ? 0.55 + eyeLevel(state.me.look) * 0.49 : eyeLevel(state.me.look)
    const lift = state.saddle ? seatHeight(seatPhase(state.saddle, clock)) : state.me.mount ? 1 : 0
    const eyeHeight =
      (state.me.trip
        ? standing + (state.me.trip.kind === 'post' ? 0.35 : -0.21)
        : state.me.boat
          ? standing + 0.12
          : shoreHeight(actors.get(p.id), standing + 0.77 * lift, 0.56))
    const requestedHeight = state.me.flight?.height || 0
    flightHeight += (requestedHeight-flightHeight)*(1-Math.exp(-dt*15))
    if (flightHeight < .01) flightHeight = 0
    const air = leap(state.me, clock)
    let lensAxes = axes
    const base = altitude(p)
    // At low angles framing raises the lens itself, preserving the pitch
    // used for steering even with a hill behind the rider.
    if (!arena && !axes.eyes && axes.tilt >= 10 && !underground && !p.room) {
      // Lifting the camera over a ridge keeps the avatar in frame on a descent.
      let incline = 0
      for (let d = 1; d <= 17; d += 0.5) {
        const rise = ground(p.x + d * axes.s, p.z + d * axes.c) - base - flightHeight
        incline = Math.max(incline, (rise - 0.35) / d)
      }
      const pitch = Math.min(79, (Math.atan(incline) * 180) / Math.PI + 2)
      if (pitch > axes.tilt) lensAxes = orientation((Math.atan2(axes.s, axes.c) * 180) / Math.PI, pitch)
    }
    frame = framing(
      lensAxes,
      p,
      width,
      height,
      zoom,
      eyeHeight,
      range,
      ground,
      flightHeight + air * (axes.eyes ? 1 : 0.32) + (arena || state.me.boat || p.room || underground ? 0 : Math.max(0,deckHeight(p,state.ice)-base)),
    )
    land(p, frame.perspective ? range + 12 : Math.hypot(width, height / lensAxes.sin) / (2 * scale) + 14)
    const camera = frame.perspective ? lens : overview
    if (frame.perspective) {
      lens.fov = (2 * Math.atan((height * 0.5) / frame.focal) * 180) / Math.PI
      lens.aspect = width / height
      lens.near = frame.near
      lens.far = frame.far
      lens.updateProjectionMatrix()
    }
    camera.position.set(frame.x, frame.y, frame.z)
    camera.rotation.set((-lensAxes.tilt * Math.PI) / 180, Math.atan2(axes.s, axes.c), 0, 'YXZ')
    let x = Math.round(p.x / 3) * 3,
      z = Math.round(p.z / 3) * 3
    sun.position.set(x - 34, base + 37, z + 9)
    sun.target.position.set(x, base, z)
    if (currentFloor !== underground) {
      if (chamber) {
        scene.remove(chamber)
        chamber.release()
      }
      currentFloor = underground
      chamber = underground && vault(underground, glowTex)
      if (chamber) scene.add(chamber)
    }
    chamber?.update(p, axes, t, lit, low)
    const caveBg =
      underground?.theme === 'cavern'
        ? 0x0d1c17
        : underground?.theme === 'astral'
          ? 0x120a24
          : 0x10121f
    scene.background.set(p.room ? 0x171422 : underground ? caveBg : 0x466635)
    const strike = storm(state,p,frame,width,height,clock,reduced?.matches)
    const flash = strike?.flash || 0
    horizon(frame, state.weather, night, arena || underground || p.room, t, state.climate, flash)
    if(arena){
      scene.background.set(roomId===4?0xecd2ac:0x171b29)
      if(scene.fog){scene.fog.color.set(roomId===4?0xecd2ac:0x171b29);scene.fog.near=90;scene.fog.far=112}
    }
    hemisphere.intensity = p.room?.kind === 'inn' ? (low ? 0.67 : 0.43) : underground ? 0.48 : 1.51 - night * 0.91
    hemisphere.intensity += flash * 1.8
    hemisphere.color.set(
      underground
        ? underground.theme === 'cavern'
          ? 0x78c7a3
          : underground.theme === 'astral'
            ? 0xa480e8
            : 0x8891c6
        : 0xdde8ff,
    )
    hemisphere.color.lerp(new T.Color(0x668cd6), night)
    hemisphere.groundColor.set(
      underground
        ? underground.theme === 'cavern'
          ? 0x405c4d
          : underground.theme === 'astral'
            ? 0x4b3575
            : 0x75647c
        : 0xc3a3a2,
    )
    torch.color.set(lit ? 0xffac49 : underground ? underground.tint : 0x89bfff)
    torch.distance = lit ? 18 : 7
    torch.intensity = lit
      ? 78 + Math.sin(t * 7) * 4 + Math.sin(t * 13) * 2
      : underground
        ? 19
        : night * 10
    torch.position.set(p.x + 0.41, base + air + (lit ? 3.2 : 3.85), p.z + 0.22)
    const outside = !arena && !underground && !p.room
    shower(p, state.weather, outside, base, t, night, low, false, state.climate)
    scenery(p, outside ? state.climate : null, t, low, state.homes, night, strike)
    vegetation(p,outside,low,state.homes)
    const streamedTerrain = outside && fields.update(p, low)
    sync(state, p, t, hover, outside, base + air)
    showWarnings(state, clock)
    meadowWind(t, state.weather)
    songbirds = fly(p, t, arena || p.room || underground, state.weather, night, low)
    brooks(p, !outside)
    pond = pools(p,t,outside,low,state.homes)
    stones(p,outside,low)
    surf(p,outside,low,state.weather)
    mill.visible = !p.room && !underground && Math.hypot(p.x + 19, p.z + 3) < 92
    fishSchool.update(p, t, arena || !!p.room || !!underground)
    time.value = t
    harbour(p, outside, t, state.weather, low)
    sun.intensity = underground
      ? 0.72
      : state.weather === 'storm'
        ? 1.1
        : state.weather === 'rain'
          ? 1.6
          : 3.24
    if (p.room) sun.intensity = p.room.kind === 'inn' ? 0.37 : 1.74
    else if (underground) sun.intensity = 0.34
    else sun.intensity *= 1 - night * 0.89
    const waterDaylight =
      (1 - night * 0.76) * (state.weather === 'storm' ? 0.65 : state.weather === 'rain' ? 0.79 : 1)
    water.material.uniforms.daylight.value = waterDaylight
    worldBorder.update(outside, waterDaylight)
    sun.color.set(0xffddaa).lerp(new T.Color(0x758ddd), night)
    if(nearbyRaid==='bloodmoon') {
      sun.color.set(0xff6047)
      sun.intensity=Math.max(0.65,sun.intensity*0.68)
    }
    if (flash) {
      sun.intensity += flash * 3
      sun.color.set(0xdce9ff)
    }
    // Automatic Day/Night streetlamps across all towns: OFF in daylight, warm flickering glow + point light at night!
    const lampOn = !p.room && !underground && night >= 0.08
    updateWindowLights(lampOn ? night : 0, t)
    const lampPower = lampOn ? Math.min(1, (night - 0.08) / 0.35) : 0
    const nearLamps = []
    for (let i = 0; i < lampGlows.length; i++) {
      const lg = lampGlows[i]
      const flick = 0.9 + 0.1 * Math.sin(t * 9.3 + i * 2.1)
      const pm = props.get(lg.o.id)
      lg.sprite.visible = lampOn && !!pm
      if (lampOn && pm) {
        lg.sprite.material.opacity = 0.86 * lampPower * flick
        lg.sprite.scale.setScalar(2.4 + 0.55 * lampPower * flick)
        const d2 = (lg.x - x) ** 2 + (lg.z - z) ** 2
        if (d2 < 36 * 36) nearLamps.push({ lg, d2, flick })
      }
      if (pm?.lampBulb) pm.lampBulb.visible = lampOn
    }
    nearLamps.sort((a, b) => a.d2 - b.d2)
    for (let i = 0; i < lampLights.length; i++) {
      const pl = lampLights[i]
      const hit = nearLamps[i]
      pl.visible = Boolean(hit && lampOn)
      if (pl.visible) {
        pl.position.set(hit.lg.x, hit.lg.y + 0.25, hit.lg.z)
        pl.intensity = 18 * lampPower * hit.flick
      }
    }
    lighting.update(p)
    selection.material.color.set(
      state.me.ward > state.now || state.me.aegis > state.now || state.me.brace > state.now
        ? 0x79ffff
        : 0xffdb82,
    )
    for (const [id, previous] of shopkeepers) {
      if (Math.hypot(p.x - previous.position.x, p.z - previous.position.z) > 80) continue
      const keeper = refreshStaff(previous, id)
      if (keeper !== previous) shopkeepers.set(id, keeper)
      const dx = p.x - keeper.position.x,
        dz = p.z - keeper.position.z
      const angle = Math.hypot(dx, dz) < 4 ? Math.atan2(dx, dz) : -0.83
      const turn = angle - keeper.rotation.y
      keeper.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 6)
      keeper.animate(t, 0, 0)
    }
    selection.visible = !axes.eyes && !swimming(p, state.ice)
    selection.conform(p)
    boundary.visible = !!state.duel && !arena
    if (boundary.visible && boundary.match !== state.duel.id) {
      boundary.match = state.duel.id
      boundary.conform(state.duel.center, state.duel.center.r)
    }
    showTrack(p, state.trail, t)
    route.visible = !!goal
    if (goal) route.conform(goal)
    focus.visible = !!hover
    if (hover) {
      const foe = hover.hostile || species[hover.type]?.dmg || hover.type === 'dummy' || hover.type === 'player' && !hover.teamTruce && !friendly(state, hover.id)
      focus.material.color.setHex(foe && (!inFront(p, hover, state.aimYaw) || !clearShot(state, p, hover)) ? 0x92969f : 0xffe699)
      focus.conform(hover, (hover.r || 0.37) + 0.59)
    }
    const snow = biome(p.x, p.z) === 'frost'
    for (let i = 0; i < dust.length; i++) {
      let m = dust[i],
        wrap = (n, d) => (((n % d) + d) % d) - d * 0.5
      m.visible = outside
      if(!outside) continue
      m.material.color.set(snow ? 0xf7ffff : [0xffdb65, 0xffa938, 0xf9efaa][i % 3])
      m.position.set(
        p.x + wrap(i * 239.05 + t * 0.66 - p.x, 40),
        (((i * 3.141 - t * 0.68) % 8) + 8) % 8,
        p.z + wrap(i * 78.23 - t * 0.32 - p.z, 30),
      )
      m.position.y += altitude(m.position)
      m.rotation.set(i + t, 2 * t + i, i + Math.sin(t))
    }
    // Keep the tool in hand between strokes at the same node. Attacks take precedence.
    const working = state.work && !state.combat && hover?.id === state.work.id && !hover.burning
    const toolAtNode = working
      ? { tree: 'axe', rock: 'pick', wheat: 'gather', herb: 'gather' }[hover.type]
      : null
    let kit, modelUploads = 0
    const frustum = creatures.begin(camera)
    // An ally's protection or a previous hit must not replace a new wind-up.
    preparations.clear()
    stances.clear()
    disruptions.clear()
    if (state.artActions) for (const action of state.artActions) {
      if (clock >= action.until) continue
      if (!action.active && !action.armed) preparations.set(action.from, action)
      else if (action.id === 'N18' || action.id === 'N14') stances.set(action.from, action)
      else if (action.id === 'N10' || action.id === 'N22') disruptions.set(action.to, action)
    }
    if (recovery) recovery.visible = false
    for (const entity of state.entities) {
      const time = entity.id === p.id ? clock : remoteClock
      if (entity.type === 'encounter') {
        let actor = actors.get(entity.id)
        const revision = encounterRevision(entity)
        if (!actor || (revision && actor.revision !== revision && !modelUploads)) {
          if (actor) removeActor(actor)
          actor = encounterModel(entity, revision)
          if (revision) modelUploads++
          actors.set(entity.id, actor)
          scene.add(actor)
        }
        actor.update(entity, t, dt, altitude(entity))
        continue
      }
      if (entity.type === 'dummy' || entity.wooden || entity.runeDummy) {
        let model = actors.get(entity.id)
        if (!model) {
          model = practiceModel(entity.wooden ? {...entity,id:'dummy',type:'dummy',group:'melee'} : entity)
          model.position.set(entity.x, altitude(entity), entity.z)
          actors.set(entity.id, model)
          scene.add(model)
        }
        if(entity.wooden)model.position.set(entity.x, altitude(entity), entity.z)
        model.kick((clock - entity.lastHit) / 1000, clock)
        continue
      }
      const current = actors.get(entity.id)?.motion
      const moving = current && t - current.began < current.ms / 1000
      let tool = entity.angling ? 'rod' : entity.id === p.id ? toolAtNode : null
      if (moving) tool = current.work ? current.weapon : null
      const remote = entity.drillModel ? {...entity,type:entity.drillModel} : entity.innSeat
        ? { ...entity, parkSeat: !state.me.room, weapon: 'wrestle', shieldTier: undefined, weaponTier: 0, weaponRune: undefined }
        : entity.saddle
        ? { ...entity, mount: entity.saddle.type, seat: seatPhase(entity.saddle, time) }
        : tool
          ? {
              ...entity,
              weapon: tool,
              workTool: tool,
              poseWeapon: entity.weapon,
              weaponTier: 0,
              weaponRune: undefined,
              shieldTier: undefined,
            }
          : entity
      if (remote.id === p.id) kit = remote
      const o = remote.id === p.id ? p : remote
      let m = actors.get(o.id)
      const creature = species[remote.type]
      const rangeToPlayer = creature ? Math.hypot(o.x - p.x, o.z - p.z) : 0
      const selected = remote.id === state.focus || remote.id === hover?.id
      const inView = !creature || selected || !!remote.windup?.maneuver || creatures.visible(o, altitude(o), rangeToPlayer, creature.height, !low)
      // Do not load an entire off-screen pack. Existing actors keep their
      // state, so effects that are already in flight can finish normally.
      if (!inView && !m) continue
      const role =
        remote.type === 'farmer'
          ? 'friend'
          : remote.type === 'guard'
            ? 'armor'
            : remote.type === 'player'
              ? remote.armor
                ? 'armor'
                : remote.id === p.id
                  ? 'hero'
                  : 'friend'
              : remote.type
      const resident = remote.type === 'npc' ? remote.id :
        remote.type === 'farmer' || remote.type === 'guard' ? remote.type : ''
      const instructor = remote.type === 'npc' ? instructorStyles[resident] : undefined
      const useRealistic =
        remote.type === 'player' &&
        isRealisticReady(remote.look?.gender === 1 ? 'female' : 'male', remote, remote.weapon)
      const ram=remote.eventId && remote.ram
      let modelKey = ram ? 'ram' : beastKeyFor(remote) || (foeReady(role) ? role : null)
      // When one template finishes downloading all pack members become
      // ready together. Spread their upgrades while retaining live poses.
      if (creature && modelKey && m?.modelKey !== modelKey) {
        if (m && !m.modelKey && (modelUploads || !inView) && !selected) modelKey = null
        else if (!m && modelUploads && rangeToPlayer > 12 && !selected) continue
        else modelUploads++
      }
      const attire =
        remote.type === 'player'
          ? [
              useRealistic ? avatarRevision(remote) : 'c',
              remote.mount,
              remote.vehicle,
              !!remote.boat,
              remote.innSeat,
              remote.lit,
              remote.outfit,
              !useRealistic && redPlayer(state, remote),
              remote.veiled,
              JSON.stringify(remote.look),
              remote.accessories, remote.mantle, remote.souvenir, remote.harness,
              remote.armorTier,
              remote.shieldTier,
              remote.weaponTier,
              remote.armorRune,
              remote.bracersRune,
              remote.bootsRune,
              remote.amuletRune,
              remote.shieldRune,
              remote.weaponRune,
            ].join(':')
          : instructor
            ? isRealisticReady('', instructor.kit) ? avatarRevision(instructor.kit) : ''
            : resident ? residentRevision(resident) : ''
      if (
        !m ||
        m.role !== role ||
        m.modelKey !== modelKey ||
        m.elite !== remote.elite ||
        m.tint !== remote.color ||
        m.weapon !== remote.weapon ||
        m.attire !== attire
      ) {
        const previous = m
        if (m) removeActor(m)
        m =
          remote.type === 'player' ||
          remote.type === 'npc' ||
          remote.type === 'guard' ||
          remote.type === 'farmer'
            ? (resident && attire && residentModel(resident, instructor)) ||
              (useRealistic && realisticHero(role, remote.color, remote.weapon, '', remote)) ||
              hero(
                role,
                remote.color,
                instructor?.kit.weapon || remote.weapon,
                remote.type === 'npc' ? remote.id : remote.type === 'farmer' ? 'farmer' : '',
                instructor?.kit || remote,
              )
            : ram ? new T.Group() : animal(role)
        if(ram) {
          const beam=encounterProp('raid-ram')
          beam.rotation.y=-Math.PI/2
          m.add(beam)
          m.animate=(time,step,attack)=>{beam.position.z=0.4*attack;beam.position.y=0.04*Math.abs(step)}
        }
        if (resident && previous?.speech) m.speech = previous.speech
        if (remote.type === 'guard') m.scale.multiplyScalar(1.11)
        if (useRealistic && remote.veiled) {
          // The server only includes the wearer and silhouettes this viewer has detected.
          m.traverse(piece => {
            if (piece.isMesh && !piece.material.transparent) piece.material = silhouette
          })
        } else if (!useRealistic && remote.type === 'player' && (remote.veiled || remote.id === p.id || redPlayer(state, remote))) {
          const surface = remote.veiled ? veiled : remote.id === p.id ? foreground : outlaw
          // Keep the rider's outline or karma tint off horses and vehicles.
          const character = m.flightBody || m.children[0]
          character.traverse((piece) => {
            if (piece.material?.isMeshStandardMaterial) piece.material = surface
          })
        }
        if (remote.veiled) m.traverse(piece => { piece.castShadow = false })
        if (remote.elite) dressElite(m, remote.elite, remote.type)
        if (!remote.saddle && current && t - current.began < current.ms / 1000) m.motion = current
        m.riding = !!remote.mount
        m.modelKey = modelKey
        m.elite = remote.elite
        m.attire = attire
        m.weapon = remote.weapon
        m.hasShield = remote.shieldTier !== undefined
        m.tint = remote.color
        m.role = role
        if (m.isRealisticFoe && role === 'drowScout') m.earlyVolley = true
        m.position.set(o.x, 0, o.z)
        m.rotation.y = previous?.rotation.y ?? o.a
        m.baseScale = m.scale.x
        m.swim = previous?.swim ?? 0
        m.wade = previous?.wade ?? 0
        m.stroke = previous?.stroke ?? 0
        m.step = previous?.step ?? 0
        m.walk = previous?.walk ?? 0
        m.pace = previous?.pace ?? 0
        m.run = previous?.run ?? 0
        m.swing = previous?.swing ?? 0
        m.foeShot = previous?.foeShot
        m.windupUntil = previous?.windupUntil
        const shadow = new T.Mesh(shade, shadows)
        shadow.rotation.x = -Math.PI / 2
        shadow.position.y = 0.044
        m.add(shadow)
        m.shadow = shadow
        actors.set(o.id, m)
        scene.add(m)
      }
      if (remote.saddle) m.motion = null
      if (remote.type === 'player' && (state.artActions || m.preparing || m.stance || m.stagger)) {
        const art = preparations.get(remote.id)
        m.preparing = art?.id
        m.charge = art ? Math.max(0, Math.min(1, (time - art.at) / Math.max(1, art.until - art.at))) : 0
        m.stance = stances.get(remote.id)?.id
        const stagger = disruptions.get(remote.id)
        m.stagger = stagger?.id
        m.staggerWeight = stagger ? Math.min(1, Math.max(0, (stagger.until - clock) / 300)) : 0
        const skill = art && arts[art.id]
        if (skill?.cost.arrow) {
          // Wind to just before release. Series repeat on the server's shot interval.
          const age = Math.max(0, clock - art.at)
          const draw = skill.interval && age > skill.windup
            ? ((age - skill.windup) % skill.interval) / skill.interval
            : age / Math.min(skill.windup, 580)
          m.motion = { weapon: remote.weapon, slot: -1, ms: 1000, began: t - 0.57 * Math.min(1, draw), aiming: true }
        } else if (m.motion?.aiming) m.motion = null
        else if (m.motion?.art && !m.motion.ms && arts[m.motion.art]?.cost.arrow) {
          // The projectile has already left the bow. Only play the follow-through.
          m.motion.ms = 540
          m.motion.began -= 0.58 * 0.54
        }
      }
      m.firstPerson = axes.eyes && remote.id === p.id
      m.visible = inView && !m.firstPerson
      if (creature && inView) applyDetail(m, rangeToPlayer, selected)
      if (remote.type === 'player' && (m.gearDetail || m.runeEffect)) {
        const distance = remote.id === p.id ? 0 : Math.hypot(o.x - p.x, o.z - p.z)
        if (remote.id !== p.id) m.gearDetail?.(distance)
        if (m.visible) updateRunes(m.runeEffect, t, distance, low)
      }
      if (m.departureX !== undefined) {
        m.position.x = m.departureX
        m.position.z = m.departureZ
        m.departureX = m.departureZ = undefined
        m.shadow.position.y = 0.044
        m.telegraph.position.y = 0.11
      }
      const distance = Math.hypot(o.x - m.position.x, o.z - m.position.z)
      if (remote.type === 'player' && distance > 0.0001 && distance < 3) {
        const yaw = Math.atan2(o.x - m.position.x, o.z - m.position.z) - o.a
        const blend = 1 - Math.exp(-dt * 22)
        m.along = (m.along ?? 1) * (1 - blend) + Math.cos(yaw) * blend
        m.across = (m.across || 0) * (1 - blend) + Math.sin(yaw) * blend
      }
      m.position.x = o.x
      m.position.z = o.z
      // Rescue and evasion only add a vertical arc to authoritative positions.
      const vault = m.preparing === 'N15' || m.preparing === 'F09' ? preparations.get(remote.id) : null
      const jumpPhase = vault
        ? Math.max(0, Math.min(1, (time - vault.at - arts[vault.id].windup) / arts[vault.id].travel))
        : leapPhase(remote, time)
      const jump = vault ? 4 * jumpPhase * (1 - jumpPhase) : leap(remote, time)
      if (state.artActions) m.markHeight = (creature?.height || (remote.elite ? 3.35 : 1.94)) * (eliteScale[remote.elite] || 1) + 0.48
      const sprinting =
        remote.type === 'player'
          ? remote.id === p.id
            ? !!(p.sprinting || remote.sprinting)
            : !!remote.sprinting
          : undefined
      const aboard = remote.boat && state.boats?.find((b) => b.id === remote.boat)
      m.position.y = aboard
        ? 0.36 + 0.045 * Math.sin(t * 1.65 + aboard.x * 0.4 + aboard.z * 0.3)
        : (arena || p.room || underground ? altitude(m.position) : Math.max(altitude(m.position),deckHeight(m.position,state.ice))) + jump
      const liftHeight = remote.flight?.height || 0
      if (remote.type === 'player') {
        m.flightHeight = remote.id === p.id ? flightHeight :
          (m.flightHeight ?? liftHeight) + (liftHeight - (m.flightHeight ?? liftHeight))*(1-Math.exp(-dt*15))
        m.position.y += m.flightHeight
        const spread = remote.flight ? Math.max(0,Math.min(1,1+(time-remote.flight.ready)/1600)) : 0
        m.wingSpread = spread || (m.wingSpread || 0)*Math.exp(-dt*7)
      }
      if(remote.airUntil>state.now) m.position.y+=2.6*Math.sin(Math.PI*Math.min(1,(remote.airUntil-state.now)/2400))
      if (m.strikeYaw !== undefined && m.swing < 0.44) m.strikeYaw = undefined
      const a = (m.strikeYaw ?? o.a) - m.rotation.y
      const turnRate = m.strikeYaw !== undefined ? 39 : 19
      m.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * (distance >= 3 ? 1 : 1 - Math.exp(-dt * turnRate))
      if (m.flightRig) flightPose(m, distance, dt)
      stride(m, aboard ? 0 : distance, resident ? residentDt : dt, sprinting, resident ? remote.type : undefined)
      m.swing = m.foeShot
        ? Math.max(0, 1 - Math.max(0, t - m.foeShot.began) * 2.14)
        : Math.max(0, m.swing - dt * 2.14)
      // Check the companion's interpolated position. It can still be on
      // the bank, on a bridge or on ice while its owner is already swimming.
      if (remote.type === 'player' || (remote.pet && m.paddles)) {
        if (remote.type === 'player') shorePose(m, remote, state.ice, jump + m.flightHeight, dt)
        else {
          const afloat = !jump && !remote.vehicle && !remote.boat && swimming(m.position, state.ice)
          m.swim += ((afloat ? 1 : 0) - m.swim) * (1 - Math.exp(-dt * 12))
        }
        m.stroke += dt * (2.35 + 3.45 * m.walk) * (m.paddles ? 1.35 / Math.sqrt(m.scale.y) : 1)
        m.shadow.position.y = 0.044 - jump - (m.flightHeight || 0)
        m.shadow.visible = m.swim + m.wade < 0.3 && !remote.boat && !remote.veiled
        wake(m)
      } else if (species[remote.type]?.aquatic || species[remote.type]?.amphibious) {
        const afloat = species[remote.type].aquatic || swimming(m.position, state.ice)
        m.swim += ((afloat ? 1 : 0) - m.swim) * (1 - Math.exp(-dt * 9))
        m.shadow.visible = m.swim < 0.3
        if (afloat) wake(m)
      }
      if (remote.type === 'player') {
        const blocked = moving || remote.saddle || jump || remote.climbing || m.swim > 0.32
        m.activity = blocked ? undefined : activityPose(remote.activity, time)
        const sneak = !blocked && remote.sneaking ? ramp(remote.sneaking - time, 0, 290) : 0
        m.sneak = (m.sneak || 0) + (sneak - (m.sneak || 0)) * (1 - Math.exp(-dt * 12))
      }
      m.pet = !!remote.pet
      if (remote.pet) {
        const u = activityTime(
          remote.feeding === undefined ? null : { kind: 'vet', start: remote.feeding },
          time,
        )
        m.nibble =
          u === undefined
            ? 0
            : ramp(u, 0.23, 0.47) * (1 - ramp(u, 0.71, 0.9)) * (0.8 + 0.2 * Math.cos(u * 32))
      }
      if (remote.type !== 'player' && remote.type !== 'npc' && remote.type !== 'guard' && remote.type !== 'farmer') {
        const base = m.baseScale || 1
        const wu = remote.windup && remote.windup.until > state.now ? remote.windup : null
        const exp = !wu && remote.exposed && remote.exposed > state.now
        const articulated = m.isRealisticFoe || m.isMonsterRig
        if (articulated) {
          m.windup = 0
          m.windupKind = wu?.kind
          m.exposed = false
          const hit = remote.hp < m.lastHp
          m.lastHp = remote.hp
          m.hurt = hit ? 1 : Math.max(0, (m.hurt || 0) - dt / 0.26)
          if (hit || m.swing || wu || remote.tauntedUntil > state.now) m.alertUntil = t + 2.8
          m.inBattle = !remote.pacified && t < m.alertUntil
        }
        const preparing = remote.rushAt > state.now
        if ((wu || exp || preparing) && !m.telegraph) {
          const ring = new T.Mesh(
            new T.RingGeometry(0.76, 1.06, 40),
            new T.MeshBasicMaterial({ color: 0xff391e, transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide }),
          )
          ring.rotation.x = -Math.PI / 2
          ring.position.y = 0.11
          m.add(ring)
          m.telegraph = ring
        }
        if (wu) {
          m.windupUntil = wu.until
          const progress = 1 - (wu.until - (articulated || wu.maneuver ? clock : state.now)) / Math.max(1, wu.delay || 1500)
          const u = Math.min(1, Math.max(0, progress))
          const ease = u * u * (3 - 2 * u)
          const tremor = u > 0.62 ? Math.sin(t * 48) * 0.055 * ((u - 0.62) / 0.38) : 0
          if (articulated) {
            // Articulated poses replace the classic model's lean and stretch.
            m.windup = u
          } else if (wu.kind === 'charge') {
            m.rotation.x = 0.24 * ease
            m.rotation.z = tremor
            m.scale.set(base * (1 + 0.07 * ease), base * (1 - 0.06 * ease), base * (1 + 0.09 * ease))
          } else if (wu.kind === 'slam') {
            m.rotation.x = -0.32 * ease
            m.rotation.z = tremor
            m.position.y += 0.22 * ease
            m.scale.set(base * (1 + 0.06 * ease), base * (1 + 0.13 * ease), base * (1 + 0.06 * ease))
          } else {
            m.rotation.x = -0.26 * ease
            m.rotation.z = 0.12 * ease + tremor
            m.position.y += 0.08 * ease
            m.scale.setScalar(base * (1 + 0.09 * ease))
          }
          if (wu.maneuver) maneuver(m, remote.id, wu, state.warnings, u)
          const color = counterColors[wu.maneuver] ||
            (wu.tech === 'ice' ? 0x00bfff : wu.kind === 'charge' || wu.tech === 'roar' ? 0xffa629 : 0xff391e)
          m.telegraph.visible = true
          m.telegraph.material.color.setHex(color)
          m.telegraph.material.opacity = 0.45 + 0.5 * ease
          m.telegraph.scale.setScalar(0.85 + 0.35 * ease)
        } else {
          if (m.windupUntil) {
            // Both a dodge and an interruption expose the attacker. Only an
            // interruption cancels the strike before the wind-up has ended.
            if (articulated && (m.interrupted || (exp && m.windupUntil > state.now))) {
              m.swing = 0
              m.releaseAt = 0
            } else {
              m.swing = 1
              m.releaseAt = t
            }
            m.interrupted = false
            m.windupUntil = 0
          }
          if (articulated) m.exposed = !!exp && !m.swing
          const snap = m.releaseAt ? Math.max(0, 1 - (t - m.releaseAt) / 0.28) : 0
          if (snap > 0) {
            if (!articulated) {
              m.rotation.x = 0.34 * Math.sin(snap * Math.PI)
              m.rotation.z = 0
              m.scale.setScalar(base * (1 + 0.05 * snap))
            }
            if (m.telegraph) m.telegraph.visible = false
          } else if (exp) {
            if (!articulated) {
              m.rotation.x = 0.18 + 0.04 * Math.sin(t * 14)
              m.rotation.z = 0.07 * Math.sin(t * 11)
              m.scale.setScalar(base)
            }
            m.telegraph.visible = true
            m.telegraph.material.color.setHex(0xffd95a)
            m.telegraph.material.opacity = 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(t * 12))
            m.telegraph.scale.setScalar(1.02)
          } else {
            m.rotation.x = 0
            m.rotation.z = 0
            m.scale.setScalar(base)
            if (preparing) {
              const u = Math.max(0, 1 - (remote.rushAt - state.now) / 850)
              m.telegraph.visible = true
              m.telegraph.material.color.setHex(0xff9426)
              m.telegraph.material.opacity = 0.55 + 0.4 * u
              m.telegraph.scale.setScalar(1.35 - 0.55 * u)
            } else if (m.telegraph) m.telegraph.visible = false
          }
        }
      }
      if (creature && disruptions.size) {
        const control = disruptions.get(remote.id)
        if (control) {
          const weight = ramp(time - control.at, 0, 130) * ramp(control.until - time, 0, 240)
          m.rotation.x = weight * (control.id === 'N22' ? -1.12 : 0.22)
          m.rotation.z = weight * 0.12 * Math.sin(t * 11)
          m.exposed = true
        }
      }
      if (aboard && vessels.has(aboard.id)) rideDeck(m, vessels.get(aboard.id))
      if (remote.vehicle === 'post') {
        const dx = Math.sin(m.rotation.y), dz = Math.cos(m.rotation.y)
        const grade = altitude({x:o.x + dx, z:o.z + dz}) - altitude({x:o.x - dx, z:o.z - dz})
        const pitch = Math.max(-0.2, Math.min(0.2, -Math.atan(grade / 2)))
        m.rotation.order = 'YXZ'
        m.rotation.x += (pitch - m.rotation.x) * (1 - Math.exp(-dt * 10))
      }
      if (creature && !animateCreature(m, t, rangeToPlayer, selected)) continue
      if (remote.type === 'player') {
        // Aim the torso while the hips and feet keep their own course.
        const yaw = (m.motion?.aimYaw ?? m.rotation.y) - m.rotation.y
        const turn = Math.atan2(Math.sin(yaw), Math.cos(yaw))
        const goal = Math.abs(turn) <= Math.PI / 2 + 0.05 ? turn * 0.76 : 0
        m.aimTwist = (m.aimTwist || 0) + (goal - (m.aimTwist || 0)) * (1 - Math.exp(-dt * 18))
      }
      const strideSwing = Math.sin(m.step) * m.walk
      let attack = Math.sin(m.swing * Math.PI)
      if (remote.pet && attack > 0) {
        // Add short poses on top of the interpolated feet, never to the simulation.
        const type = remote.type, power = m.petSpecial ? 1 : 0.55
        if (type === 'wolf' && m.petSpecial) attack = Math.abs(Math.sin(m.swing * Math.PI * 2))
        const lift = { hare:0.48, fox:0.26, wolf:0.15, boar:0.07, stag:0.14,
          owl:-0.68, mistfox:0.23, starstag:0.21, wyrm:0.12 }[type]
        m.position.y += lift * attack * power
        m.rotation.order = 'YXZ'
        m.rotation.x = attack * power * (type === 'owl' ? 0.4 * (2*m.swing-1) :
          type === 'stag' || type === 'boar' ? 0.22 : type === 'starstag' ? -0.19 : -0.09)
        m.rotation.z = type === 'fox' ? 0.29 * attack * power : 0
      } else if (remote.pet) m.rotation.x = m.rotation.z = 0
      if (species[remote.type]?.pace) {
        m.animate(t, strideSwing, attack, m.swim, m.stroke, m.walk, m.step, m.run, jump, jumpPhase)
      } else {
        m.animate(t, strideSwing, attack, m.swim, m.stroke, m.walk, m.step, remote.seat, jump,
          remote.climbing, m.run, jumpPhase)
      }
      if (remote.elite === 'boss' && state.boss?.recovering && m.visible) {
        recovery ??= recoveryAura(scene)
        recovery.rise(m.position, t, (creature?.height || 2) * eliteScale.boss, low)
      }
      m.updateBoss?.(t)
      if (m.foeShot) releaseFoeShot(m, magic, t)
      else if (m.foeRelease && m.volley) {
        const cone = state.warnings.find((w) => w.source === remote.id && w.shape === 'cone')
        releaseVolley(m, magic, t, clock, cone)
      }
    }
    for (const [k, m] of actors)
      if (!state.entities.some((o) => o.id === k)) {
        actors.delete(k)
        if (!falls.retire(k, m, state.me, t, low)) removeActor(m)
      }
    falls.update(state.me, t, low, actors)
    const region = p.room?.id || underground || outside
    if (!low && refreshShadows(t, t - shadowTime, streamedTerrain || modelUploads, region !== shadowRegion)) {
      shadowRegion = region
      renderer.shadowMap.needsUpdate = true
      shadowTime = t
    }
    const shadowFrustum = resources.flush(frustum, !low && renderer.shadowMap.needsUpdate ? sun : null)
    showTowns(p, outside, axes.eyes, frustum, shadowFrustum)
    float(state.work, state.now, actors.get(p.id), axes.eyes)
    magic.paint(t, low, state.fields, clock, p, state.entities, axes.eyes ? p.id : undefined, state.party?.portal)
    if (editor?.active) return editor.render(renderer, scene, interior, width, height)
    if (state.artActions?.length) martial ??= martialFX(scene, actors, glowTex, camera)
    martial?.(state.artActions, clock)
    diagnostics?.hitches.phase('scene', performance.now(), !low && renderer.shadowMap.needsUpdate)
    const programs = diagnostics && renderer.info.programs.length
    const textures = diagnostics && renderer.info.memory.textures
    renderer.render(scene, camera)
    diagnostics?.hitches.uploads(renderer.info.programs.length - programs, renderer.info.memory.textures - textures)
    if (axes.eyes && kit && !state.me.death) {
      const actor = actors.get(p.id)
      hands ??= firstPerson(glowTex)
      hands.pose(
        kit,
        t,
        width / height,
        actor.motion,
        actor.walk * (kit.mount ? 0.35 : 1),
        actor.step,
        actor.swim,
        underground ? 0.92 : night,
        actor.activity,
        actor.sneak,
        !kit.mount && !kit.boat && !kit.vehicle ? leapPhase(state.me, clock) : 0,
        actor.stroke,
      )
      updateRunes(hands.kit.root.runeEffect, t, 0, low)
      hands.render(renderer)
    }
    diagnostics?.hitches.phase('gl', performance.now())
    meter?.()
    return strike
  }
  return {
    draw,
    local,
    orient,
    get pond() { return pond },
    get songbirds() { return songbirds },
    horizontal: (x, z) => axes.horizontal(x, z),
    ground: (x, z) => axes.ground(x, z),
    world,
    actors,
    falls,
    magic,
    actor(id) {
      return (extra?.name==='resident-'+id?extra:null) || shopkeepers.get(id) || actors.get(id)
    },
    speak(id, length) {
      const actor = interior && interior.staffId === id ? interior.attendant :
        interior?.patrons?.find((p) => p.voiceId === id) || this.actor(id)
      actor?.speak?.(performance.now() * 0.001, length)
    },
    resetZoom() {
      zoom = 1
      resize()
    },
    zoom: (d) => {
      zoom = Math.max(0.68, Math.min(2.65, zoom * d))
      resize()
    },
    toggleMeter() {
      meter = performanceMeter(renderer, !meter)
    },
    quality: (lite) => {
      low = lite
      renderer.shadowMap.enabled = !low
      fields.clear()
      shadowTime = -1
      resize()
    },
  }
}
