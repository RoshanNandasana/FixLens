import {z} from 'zod'
import {PNG} from 'pngjs'
import {PublicError} from '../config.ts'
export const zones=['contrast','quantity','delivery','other'] as const
export type Target=Exclude<typeof zones[number],'other'>
export const form=z.strictObject({
 note:z.string().trim().min(1).max(400).regex(/^[^\x00-\x08\x0B-\x1F\x7F]*$/),
 zone:z.enum(zones),
 screenshot:z.string().max(7000000).regex(/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/)
})
export const undoForm=z.strictObject({id:z.number().int().positive()})
export function imageBytes(data:string){
 try{
  const bytes=Buffer.from(data.split(',')[1],'base64')
  const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20)
  if(w<100||h<100||w*h>8500000||w>5400||h>5400||bytes[24]!==8||bytes[28]!==0) throw Error()
  const image=PNG.sync.read(bytes)
  let marked=false
  for(let i=0;i<image.data.length;i+=4){
    if(image.data[i]===238 && image.data[i+1]===41 && image.data[i+2]===73){marked=true;break}
  }
  if(!marked) throw Error()
  return PNG.sync.write(image)
 }catch{throw new PublicError('Draw a clear mark on a valid PNG screenshot, up to 8.5 megapixels.')}
}

// Only a fixed symptom category crosses the trust boundary. The original note stays local.
export function classify(zone:string,note:string): Target|null {
 const cues:Record<Target,RegExp>={
  contrast:/contrast|pale|light|read|visible|faint|invisible|white|colour|color|dark|blends|washed out/i,
  quantity:/quantity|quantities|count|multiply|unit|subtotal|twice|sum|adds? up|items?|pieces?|ignores? the second/i,
  delivery:/shipping|delivery|after discount|threshold|free|fee|courier/i
 }
 if(zone==='other'||!Object.hasOwn(cues,zone))return null
 const target=zone as Target
 return cues[target].test(note) ? target : null
}
