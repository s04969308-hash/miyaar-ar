#!/usr/bin/env node
import { readFileSync, statSync } from 'node:fs'
import { audit } from './dist/core.js'
const args=process.argv.slice(2)
const read=path=>{
 if(statSync(path).size>524288) throw Object.assign(Error(),{code:'large'})
 return new TextDecoder('utf8',{fatal:true}).decode(readFileSync(path))
}
try {
 if(args.length<1||args.length>2) throw Object.assign(Error(),{code:'usage'})
 const report=audit({mode:'json',target:read(args.at(-1)),source:args.length===2?read(args[0]):''})
 console.log(JSON.stringify(report,null,2))
 process.exitCode=report.errors?1:0
}catch(e){
 console.error(JSON.stringify({error:e.code||'invalid input',side:e.side,line:e.line,usage:'node cli.js [en.json] ar.json'}))
 process.exitCode=2
}
