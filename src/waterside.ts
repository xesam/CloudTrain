import {box,gradient,line,oval,random,type Brush} from './paint'
import {at,cream,ink,person} from './countryside'

export function water(c:Brush,w:number,y:number,d:number,t:number){
 box(c,0,y,w,802-y,0,gradient(c,0,y,0,800-y,'#8cdbca','#298ca1','#3f527d'))
 const rand=random(939)
 for(let i=0;i<w*.18;i++){
 const v=y+(800-y)*rand()
 const x=(rand()*(w+140)+w+140-d*.042)%(w+140)-70+Math.sin(t*2+i)*8
 const length=7+rand()*45
 line(c,x,v,x+length,v,i%4?'#fff7bb67':'#38366144',1+rand()*3)
 }
}
export function bicycle(c:Brush,x:number,y:number,turn:number,wave:number,push=false){
 at(c,x,y,1,()=>{
 person(c,push?-46:-7,-(push?0:12),.78,wave,'#d34530',push?Math.sin(turn)*.56:0)
 if(push)line(c,-33,-32,-11,-36,ink,5)
 for(const u of [-25,25]){
 oval(c,u,-15,15,15,'#fff5c629',ink,3)
 for(let i=0;i<4;i++){
 const dx=14*Math.cos(turn+i*.785),dy=14*Math.sin(turn+i*.785)
 line(c,u-dx,-15-dy,u+dx,-15+dy,cream,1)
 }
 }
 for(const [x1,y1,x2,y2] of [[-25,-15,-9,-34],[-9,-34,0,-15],[0,-15,-25,-15],[0,-15,16,-32],[16,-32,-9,-34],[25,-15,12,-42]]){
 line(c,x1,y1,x2,y2,ink,5)
 line(c,x1,y1,x2,y2,'#ffcc38',2)
 }
 line(c,8,-42,19,-42,ink,4)
 oval(c,0,-15,5,5,ink)
 })
}
