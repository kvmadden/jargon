// Lightweight index so the starting page need not load the entire question bank.
// Rebuild and validate the actual paper on resume. Never persist a search string.
type Mark = { id:string; form:0|1; ids?:string[]; cursor:number; length:number; interval:number };
const key=(user:string)=>'jargon:practice:bookmarks:v1:'+JSON.stringify(user);
function list(user:string):Mark[] {
  if (!user) return [];
  try {
    const stored=JSON.parse(localStorage.getItem(key(user))??'[]');
    return Array.isArray(stored)?stored.slice(0,16).filter(m=>m && typeof m.id==='string'
      && (m.form===0||m.form===1) && [7,14].includes(m.interval)
      && Number.isInteger(m.cursor) && m.cursor>=0 && m.cursor<m.length
      && (m.ids===undefined?m.length===56:Array.isArray(m.ids)&&m.ids.length>0&&m.ids.length<=512
        && m.ids.every((s:unknown)=>typeof s==='string' && s.length<=128) && [4,8,12].includes(m.length))
    ):[];
  } catch {return [];}
}
export function rememberSet(user:string,id:string,mark?:Mark) {
  if(!user)return;
  try {
    const stack=list(user).filter(m=>m.id!==id);
    if(mark)stack.unshift(mark);
    if(stack.length)localStorage.setItem(key(user),JSON.stringify(stack.slice(0,16)));
    else localStorage.removeItem(key(user));
  } catch { /* a set can still be opened from its own subject */ }
}
export function lastSet(user:string) {
  const mark=list(user)[0];
  if(!mark)return;
  const title=mark.ids?'short set':'CPHQ form';
  return {...mark,label:'resume '+title+' '+(mark.form?'B':'A')+' · question '+(mark.cursor+1)+' of '+mark.length};
}
