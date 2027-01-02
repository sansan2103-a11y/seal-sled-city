import luna from './luna.mjs?v=20'
import clocktower from './clocktower.mjs?v=20'
import mirrorpalace from './mirrorpalace.mjs?v=20'
import ninjacastle from './ninjacastle.mjs?v=20'
import abyss from './abyss.mjs?v=20'
import skycastle from './skycastle.mjs?v=20'
import skybridge from './skybridge.mjs?v=20'
import sushi from './sushi.mjs?v=18'
import magma from './magma.mjs?v=19'
import cyber from './cyber.mjs?v=19'
import galaxy from './galaxy.mjs?v=19'
import highway from './highway.mjs?v=19'
import school from './school.mjs?v=19'
import market from './market.mjs?v=19'
import sento from './sento.mjs?v=18'
import kitchen from './kitchen.mjs?v=19'
import {highlands} from './precipice.mjs?v=22'
import hakodate from './hakodate.mjs?v=20'
import sapporo from './sapporo.mjs?v=20'
import asahikawa from './asahikawa.mjs?v=20'
import {course} from '../engine/course.mjs?v=22'
import {createRide} from '../engine/play.mjs?v=22'
export const catalog=[hakodate,sapporo,asahikawa,luna,clocktower,mirrorpalace,ninjacastle,abyss,skycastle,skybridge,sushi,magma,cyber,galaxy,highway,school,market,sento,kitchen,...highlands]
export function stage(id){
 const data=catalog.find(s=>s.id===Number(id))
 if(!data)throw RangeError('Unknown stage '+id)
 return createRide(course(data))
}
