import luna from './luna.mjs'
import clocktower from './clocktower.mjs'
import mirrorpalace from './mirrorpalace.mjs'
import ninjacastle from './ninjacastle.mjs'
import abyss from './abyss.mjs'
import skycastle from './skycastle.mjs'
import skybridge from './skybridge.mjs'
import sushi from './sushi.mjs?v=18'
import magma from './magma.mjs'
import cyber from './cyber.mjs'
import galaxy from './galaxy.mjs'
import highway from './highway.mjs'
import school from './school.mjs'
import market from './market.mjs'
import sento from './sento.mjs?v=18'
import kitchen from './kitchen.mjs'
import hakodate from './hakodate.mjs'
import sapporo from './sapporo.mjs'
import asahikawa from './asahikawa.mjs'
import {course} from '../engine/course.mjs?v=18'
import {createRide} from '../engine/play.mjs?v=18'
export const catalog=[hakodate,sapporo,asahikawa,luna,clocktower,mirrorpalace,ninjacastle,abyss,skycastle,skybridge,sushi,magma,cyber,galaxy,highway,school,market,sento,kitchen]
export function stage(id){
 const data=catalog.find(s=>s.id===Number(id))
 if(!data)throw RangeError('Unknown stage '+id)
 return createRide(course(data))
}
