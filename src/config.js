export const presets = { Low: 10000, Medium: 25000, Studio: 35000, High: 50000 }
export const floor = -5.65
export const depthPresets = { Clear: 0.17, Balanced: 0.32, Lush: 0.51 }
export const defaults = { density: 'Studio', depth: 'Lush', background: '#03090d' }
export const layerLabels = { foliage: 'Branches', trunk: 'Trunk', star: 'Star', garland: 'Garland', ornaments: 'Ornaments', reflection: 'Reflection' }
export const allLayers = Object.fromEntries(Object.keys(layerLabels).map(key => [key, true]))
