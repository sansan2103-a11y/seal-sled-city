import hakodate from './hakodate.mjs'
import sapporo from './sapporo.mjs'
import {course} from '../engine/course.mjs'
import {createRide} from '../engine/play.mjs'
export const catalog=[hakodate,sapporo]
export function stage(id){
 const data=catalog.find(s=>s.id===Number(id))
 if(!data)throw RangeError('Unknown stage '+id)
 return createRide(course(data))
}
