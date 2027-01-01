import luna from './luna.mjs'
import clocktower from './clocktower.mjs'
import mirrorpalace from './mirrorpalace.mjs'
import ninjacastle from './ninjacastle.mjs'
import abyss from './abyss.mjs'
import skycastle from './skycastle.mjs'
import skybridge from './skybridge.mjs'
import hakodate from './hakodate.mjs'
import sapporo from './sapporo.mjs'
import asahikawa from './asahikawa.mjs'
import {course} from '../engine/course.mjs?v=10'
import {createRide} from '../engine/play.mjs?v=10'
export const catalog=[hakodate,sapporo,asahikawa,luna,clocktower,mirrorpalace,ninjacastle,abyss,skycastle,skybridge]
export function stage(id){
 const data=catalog.find(s=>s.id===Number(id))
 if(!data)throw RangeError('Unknown stage '+id)
 return createRide(course(data))
}
