import { presets } from '../config.js'
import { evergreen } from './foliage.js'
import { decorations } from './decorations.js'

export function buildTree(preset) {
  const accents = decorations()
  // The same master set is used at every density. Keep central
  // structural lines and sample the shoots in a stable order.
  const foliage = evergreen().sort((a, b) => a.order - b.order)
  const represented=new Set(accents.map(word=>word.id))
  const first=[],rest=[]
  for(const word of foliage){
    if(represented.has(word.id))rest.push(word)
    else {first.push(word);represented.add(word.id)}
  }
  return first.concat(rest).slice(0, presets[preset] - accents.length).concat(accents)
}
