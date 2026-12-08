import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {test} from 'node:test'
import assert from 'node:assert/strict'
const code=readFileSync(new URL('../public/sw.js',import.meta.url),'utf8')
function intercepted(path,mode='navigate'){
 const handlers={};let response
 const request={method:'GET',url:'https://jargon.example'+path,mode,headers:new Headers()}
 runInNewContext(code,{URL,self:{origin:'https://jargon.example',addEventListener:(name,fn)=>{handlers[name]=fn}},fetch:async()=>new Response('synthetic',{status:401}),caches:{match:async()=>undefined}})
 handlers.fetch({request,respondWith:p=>{response=p}})
 return response!==undefined
}
test('leaves private learner pages, sign-in and scripts to the authenticated network',()=>{
 for(const [path,mode] of [['/demos/jargon','navigate'],['/demos/jargon/home','navigate'],['/demos/jargon/_sign','navigate'],['/demos/jargon/assets/course.js','cors']])assert.equal(intercepted(path,mode),false,path)
})
test('the ordinary learner still uses the app shell',()=>{
 assert.equal(intercepted('/home'),true)
})
