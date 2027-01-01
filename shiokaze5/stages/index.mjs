import luna from './luna.mjs'
import hakodate from './hakodate.mjs'
import sapporo from './sapporo.mjs'
import asahikawa from './asahikawa.mjs'
import {course} from '../engine/course.mjs'
import {createRide} from '../engine/play.mjs'
export const catalog=[hakodate,sapporo,asahikawa,luna]
export function stage(id){
 const data=catalog.find(s=>s.id===Number(id))
 if(!data)throw RangeError('Unknown stage '+id)
 return createRide(course(data))
}