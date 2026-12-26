import fs from 'node:fs/promises'
import sharp from 'sharp'
import {mathjax} from 'mathjax-full/js/mathjax.js'
import {TeX} from 'mathjax-full/js/input/tex.js'
import {SVG} from 'mathjax-full/js/output/svg.js'
import {liteAdaptor} from 'mathjax-full/js/adaptors/liteAdaptor.js'
import {RegisterHTMLHandler} from 'mathjax-full/js/handlers/html.js'
const adaptor=liteAdaptor()
RegisterHTMLHandler(adaptor)
const doc=mathjax.document('',{InputJax:new TeX(),OutputJax:new SVG({fontCache:'none'})})
const symbols=JSON.parse(await fs.readFile('data/equations.json','utf8'))
const size=4096
function layout(resolution){
  let x=4,y=4,row=0
  const tiles=symbols.map((s,index)=>{
    const density=s.id==='ME-38'?210:resolution
    return {index,width:Math.ceil(s.emWidth*density),height:Math.ceil(s.emHeight*density)}
  }).sort((a,b)=>b.height-a.height)
  for(const t of tiles){
    if(x+t.width+4>size){y+=row+8;x=4;row=0}
    t.left=x;t.top=y;x+=t.width+8;row=Math.max(row,t.height)
  }
  return y+row+4<=size?tiles:null
}
let tiles
for(let resolution=100;resolution>=30&&!tiles;resolution--)tiles=layout(resolution)
if(!tiles)throw Error('Atlas capacity exceeded')
const metrics=[],layers=[]
for(const {index,width,height,left,top} of tiles){
  const s=symbols[index],node=adaptor.firstChild(doc.convert(s.tex,{display:true}))
  const [x,y,w,h]=adaptor.getAttribute(node,'viewBox').split(' ').map(Number)
  const bw=s.emWidth*1000,bh=s.emHeight*1000
  adaptor.setAttribute(node,'viewBox',[x-(bw-w)/2,y-(bh-h)/2,bw,bh].join(' '))
  adaptor.setAttribute(node,'width',String(width));adaptor.setAttribute(node,'height',String(height))
  layers.push({left,top,input:Buffer.from(adaptor.outerHTML(node).replaceAll('currentColor','white'))})
  metrics[index]={id:s.id,emWidth:s.emWidth,aspect:s.emWidth/s.emHeight,ornament:s.ornamentCandidate,rect:[left/size,1-(top+height)/size,width/size,height/size]}
}
await sharp({create:{width:size,height:size,channels:4,background:'#00000000'}}).composite(layers).png({palette:true,colours:256}).toFile('src/assets/math.png')
await fs.writeFile('src/assets/math.json',JSON.stringify(metrics))
