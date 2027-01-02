import luna from './luna.mjs?v=23'
import clocktower from './clocktower.mjs?v=23'
import mirrorpalace from './mirrorpalace.mjs?v=23'
import ninjacastle from './ninjacastle.mjs?v=23'
import abyss from './abyss.mjs?v=23'
import skycastle from './skycastle.mjs?v=23'
import skybridge from './skybridge.mjs?v=23'
import sushi from './sushi.mjs?v=18'
import magma from './magma.mjs?v=26'
import cyber from './cyber.mjs?v=26'
import galaxy from './galaxy.mjs?v=26'
import highway from './highway.mjs?v=26'
import school from './school.mjs?v=26'
import market from './market.mjs?v=26'
import sento from './sento.mjs?v=26'
import kitchen from './kitchen.mjs?v=26'
import {highlands} from './precipice.mjs?v=26'
import {trickyStages} from './tricky.mjs?v=28'
import hakodate from './hakodate.mjs?v=23'
import sapporo from './sapporo.mjs?v=23'
import asahikawa from './asahikawa.mjs?v=23'
import {course} from '../engine/course.mjs?v=28'
import {createRide} from '../engine/play.mjs?v=28'
export const catalog=[hakodate,sapporo,asahikawa,luna,clocktower,mirrorpalace,ninjacastle,abyss,skycastle,skybridge,sushi,magma,cyber,galaxy,highway,school,market,sento,kitchen,...highlands,...trickyStages]
export function stage(id){
 const data=catalog.find(s=>s.id===Number(id))
 if(!data)throw RangeError('Unknown stage '+id)
 return createRide(course(data))
}
