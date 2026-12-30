// Local integration server for browser and existing account regression tests.
import { createServer } from "node:http";
import worker from "../server/akun.js";
import { localD1 } from "./online-d1.mjs";

const DB=localD1();
const port=Number(process.argv[2]||8799);
// Explicit opt-in clock control for automated test fixtures only. Loopback only.
const testing=process.argv.includes("--test-clock");
const actualNow=Date.now;let offset=0;
if(testing)Date.now=()=>actualNow()+offset;
const server=createServer(async (req,res)=>{
  try{
    const chunks=[];
    for await(const chunk of req) chunks.push(chunk);
    const body=Buffer.concat(chunks);
    if(testing&&req.method==="POST"&&req.url==="/__test/advance"){
      const {ms}=JSON.parse(body.toString());
      if(!Number.isSafeInteger(ms)||ms<0||ms>3600000){res.writeHead(400);return res.end();}
      offset+=ms;res.writeHead(200,{"content-type":"application/json"});return res.end(JSON.stringify({now:Date.now()}));
    }
    const response=await worker.fetch(new Request("http://127.0.0.1:"+port+req.url,{
      method:req.method,headers:req.headers,...(body.length?{body}:{})
    }),{DB});
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  }catch(e){console.error(e);res.writeHead(500);res.end(JSON.stringify({galat:"server"}));}
});
server.listen(port,"127.0.0.1",()=>console.log("Local Online Arena test server on "+port));
