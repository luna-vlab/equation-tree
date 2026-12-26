import { Vector3 as V } from 'three'
import { floor } from '../config.js'
import { randomStream } from './placement.js'
import symbols from '../assets/math.json' with { type: 'json' }
const { sin, cos } = Math
// Pack whole formulas into the permanent lower trunk. Score gaps in
// projection while the camera is frontal, then build depth behind them.
export function trunkBase() {
  const random = randomStream(847)
  const short = symbols.map((_,i)=>i).filter(i=>symbols[i].emWidth<=6.4)
  const base = []
  for(let i=0;i<168;i++){
    const id = i===0 ? 0 : short[Math.floor(random()*short.length)]
    const length = symbols[id].emWidth*.022
    const height = length/symbols[id].aspect
    const packingIndex = .079*i+7*(1-Math.exp(-i/18))
    // Increase the depth-facing bias in the latter part of the packing sequence.
    const biasIndex = packingIndex+4.85*Math.pow(Math.max(0,i-112)/55,2)
    const progress = Math.min(1,Math.max(0,(packingIndex-6)/12))
    const top = .66+.64*progress*progress*(3-2*progress)
    let best = -Infinity, mid
    for(let n=0;n<90;n++){
      const y = i===0 ? .39 : .044+random()*(top-.044)
      const radius = .214-.032*y
      const x = i===0 ? 0 : (2*random()-1)*(radius-length/2)
      const depth = Math.sqrt(radius*radius-x*x)
      const z = depth*(1-2*random()*Math.min(1,i/90))
      let score = Infinity
      for(const other of base){
        const dx = 2*(x-other.mid.x)/(length+other.length+.025)
        const dy = 2*(floor+y-other.mid.y)/(height+other.height+.033)
        const dz = (z-other.mid.z)*Math.max(0,progress-.65)*5
        score = Math.min(score,dx*dx+dy*dy+dz*dz)
      }
      // Favor openings in a gradually changing azimuth.
      if(biasIndex>18){
        const turn = Math.min(1,(biasIndex-18)/7)
        const facing = (x*sin(turn*1.5)+z*cos(turn*1.5))/radius
        score *= 1+.88*facing
      }
      if(!mid || score>best){
        best=score
        mid=new V(x,floor+y,z)
      }
    }
    const tone=.65+.45*random()
    base.push({id,length,height,mid,dir:new V(1,0,0),group:0,trunk:true,
      packed:true,order:-3,color:[.86*tone,.46*tone,.21*tone]})
  }
  return base
}

export function addStem(line, words) {
  const tau = 2 * Math.PI
  for (let j = 0; j < 22; j++) {
    const a = (tau * j) / 22
    line(
      (t) =>
        new V(
          0.198 * (1 - t) * sin(a + t),
          floor + 10.62 * t,
          0.198 * (1 - t) * cos(a + t),
        ),

      (t, r) =>
        (t < 0.13 ? [0.87, 0.5, 0.22] : [0.055, 0.21, 0.095]).map(
          (v) => v * (0.42 + r * 0.65),
        ),
    )
  }
  const stem=words.filter(w=>w.mid.y>=floor+1.32)
  for (const word of stem) word.trunk = true
  words.splice(0,words.length,...trunkBase(),...stem)
  for (const word of words) word.order = word.mid.y < -4.1 ? -2 : word.order
}
