"use strict";
const $ = id => document.getElementById(id);
const f0=x=>Math.round(x).toLocaleString("en-US"),f1=x=>Number(x).toFixed(1), f2=x=>Number(x).toFixed(2);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sum=a=>a.reduce((s,x)=>s+x,0);
const avg=a=>a.length?sum(a)/a.length:0;
const escape=s=>String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const range=(n)=>Array.from({length:n},(_,i)=>i);
const perm=a=>a.length<=1?[a]:a.flatMap((x,i)=>perm(a.filter((_,j)=>i!==j)).map(r=>[x,...r]));
const colors=["#8bbce0","#8bdbb5","#ffc281","#b9a1e8","#e49ca2","#7dcfd9","#d8d9a6","#a49adc"];
function svg(content,label,w=640,h=340){return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+escape(label)+'">'+content+'</svg>'}
function legend(items){return '<div class="model-legend">'+items.map(([label,color])=>'<span><i style="background:'+color+'"></i>'+escape(label)+'</span>').join("")+'</div>'}
function bars(rows,max){return '<div class="model-bars">'+rows.map(r=>'<div class="model-bar-row"><span>'+escape(r.label)+'</span><div class="model-bar-track" role="img" aria-label="'+escape(r.label+": "+r.value)+'"><div class="model-bar-fill '+(r.kind||"")+'" style="width:'+clamp(r.value/max*100,0,100)+'%"></div></div><strong>'+escape(r.text??f1(r.value))+'</strong></div>').join("")+'</div>'}
function table(headers,rows){return '<div class="model-table-wrap"><table class="model-table"><thead><tr>'+headers.map(h=>'<th scope="col">'+escape(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((v,i)=>i===0?'<th scope="row">'+escape(v)+'</th>':'<td'+(typeof v==="object"&&v.warn?' class="warn"':'')+'>'+escape(typeof v==="object"?v.value:v)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>'}
function linechart(series,labels,opts={}){
 let w=640,h=315,p=48,n=labels.length,values=series.flatMap(s=>s.values.filter(Number.isFinite)),min=opts.min??Math.min(...values),max=opts.max??Math.max(...values);if(min===max)max=min+1;
 const X=i=>p+(w-p*2)*i/Math.max(1,n-1),Y=v=>h-p-(h-p*2)*(v-min)/(max-min);
 let out=range(5).map(i=>{let v=min+(max-min)*i/4,y=Y(v);return '<line class="grid-line" x1="'+p+'" x2="'+(w-p)+'" y1="'+y+'" y2="'+y+'"/><text class="plot-label" x="'+(p-6)+'" y="'+(y+3)+'" text-anchor="end">'+escape(opts.tick?opts.tick(v):f1(v))+'</text>'}).join("");
 out+='<path class="axis" d="M'+p+','+p+'V'+(h-p)+'H'+(w-p)+'" fill="none"/>';
 labels.forEach((l,i)=>{if(n<=12||i%2===0||i===n-1)out+='<text class="plot-label" x="'+X(i)+'" y="'+(h-p+19)+'" text-anchor="middle">'+escape(l)+'</text>'});
 for(const s of series){let path="",pen=false; s.values.forEach((v,i)=>{if(!Number.isFinite(v)){pen=false;return}path+=(pen?"L":"M")+X(i)+","+Y(v);pen=true});out+='<path class="plot-line" stroke="'+s.color+'" '+(s.dashed?'stroke-dasharray="6 5"':'')+' d="'+path+'"/>';if(!s.dashed)s.values.forEach((v,i)=>{if(Number.isFinite(v))out+='<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="3.2" fill="'+s.color+'"><title>'+escape(s.label+" "+labels[i]+": "+f2(v))+'</title></circle>'})}
 return svg(out,opts.label||"Line chart",w,h)+legend(series.map(s=>[s.label,s.color]));
}
const models={};
// 08: fixed equal-area plant layout; compare exact enumeration on synthetic flow matrix.
{
 const names=["Receiving","Molding","Electrical","Assembly","Inspection","Dispatch"],base=[0,4,2,5,1,3],flows=[[0,1,24],[0,2,18],[1,3,30],[2,3,22],[3,4,34],[4,5,34]],pos=[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]];
 const cost=(a)=>sum(flows.map(([u,v,q])=>{let p=pos[a.indexOf(u)],r=pos[a.indexOf(v)];return q*(Math.abs(p[0]-r[0])+Math.abs(p[1]-r[1]))}));const best=perm(range(6)).reduce((b,a)=>cost(a)<cost(b)?a:b,base);
 models.layout={controls:[{id:"layout",label:"Layout",options:[["base","Original"],["best","Optimized"]],value:"base"},{id:"volume",label:"Flow multiplier",min:.5,max:2,step:.25,value:1}],action:{label:"OPTIMIZE LAYOUT",values:{layout:"best"}},
 draw(v){const a=v.layout==="best"?best:base,xy=i=>{let p=pos[a.indexOf(i)];return [114+p[0]*206,92+p[1]*146]};
 let s=flows.map(([u,w,q])=>{let [x,y]=xy(u),[X,Y]=xy(w);return '<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="#8bbce0" stroke-width="'+(q/10+1)+'" opacity=".54" class="subtle-line"/>'}).join("");
 for(let i=0;i<6;i++){let[x,y]=xy(i);s+='<rect x="'+(x-82)+'" y="'+(y-33)+'" width="164" height="66" rx="3" class="node"/><text text-anchor="middle" x="'+x+'" y="'+(y+4)+'" class="node-label">'+names[i]+'</text>'}
 const b=cost(base)*v.volume,c=cost(a)*v.volume;
 return {html:svg(s,"Six-department floor layout with material flows",640,320)+legend([["Material flow","#8bbce0"],["Department","#142c3c"]]),metrics:[["FLOW-DISTANCE",f0(c),"Load × grid distance"],["REDUCTION",f1(100*(b-c)/b)+"%","Versus original layout"],["LAYOUTS CHECKED","720","Every equal-area assignment"]],note:"A simplified 2×3 grid uses synthetic interdepartmental loads and Manhattan distance. This finds an exact optimum for the small grid, not for arbitrary real factory geometry."};}
 };
}
// 09: largest eligible task first, precedence respected, load station to cycle time.
{
 const tasks=[["A",21,[]],["B",17,["A"]],["C",12,["A"]],["D",19,["B"]],["E",15,["B","C"]],["F",11,["C"]],["G",18,["D","E"]],["H",10,["F","G"]]];
 function balance(cycle){let done=new Set(),s=[];while(done.size<tasks.length){let used=0,items=[];while(true){let avail=tasks.filter(([id,t,p])=>!done.has(id)&&p.every(x=>done.has(x))&&used+t<=cycle).sort((a,b)=>b[1]-a[1]);if(!avail.length)break;let t=avail[0];items.push(t);used+=t[1];done.add(t[0])}if(!items.length)throw Error("Cycle time infeasible");s.push({items,used})}return s}
 models.balance={controls:[{id:"cycle",label:"Target cycle time (sec)",min:22,max:60,step:2,value:36}],draw(v){const s=balance(v.cycle),total=sum(tasks.map(t=>t[1])),eff=total/(s.length*v.cycle)*100;
 let html='<div class="model-stations">'+s.map((st,i)=>'<div class="station-row"><span>ST '+(i+1)+'</span><div class="station-track">'+st.items.map(t=>'<div class="station-task" title="'+t[0]+': '+t[1]+' sec" style="width:'+t[1]/v.cycle*100+'%;background:'+colors[tasks.indexOf(t)]+'">'+t[0]+'</div>').join("")+'</div><strong>'+st.used+'s</strong></div>').join("")+'</div>'+legend(tasks.map((t,i)=>[t[0]+" · "+t[1]+"s",colors[i]]));
 return {html,metrics:[["WORKSTATIONS",s.length,"Heuristic assignment"],["LINE EFFICIENCY",f1(eff)+"%","Task time / available station time"],["THEORETICAL MIN.",Math.ceil(total/v.cycle),"Lower bound, before precedence"]],note:"Largest eligible task first, with all precedence constraints respected. Idle time is the unfilled portion of a station. A heuristic can require more stations than the theoretical lower bound."}}
 };
}
// 10: time-phased replenishment and finite capacity check.
models.mrp={controls:[{id:"lot",label:"Order lot size",min:50,max:200,step:25,value:100},{id:"growth",label:"Demand multiplier",min:.7,max:1.5,step:.1,value:1},{id:"capacity",label:"Weekly capacity (hours)",min:20,max:75,step:5,value:40}],draw(v){
 const demand=[90,120,85,150,110,180,95,130].map(x=>Math.round(x*v.growth));let inv=80,rec=[],end=[];
 demand.forEach(d=>{let q=Math.max(0,Math.ceil((d+20-inv)/v.lot)*v.lot);rec.push(q);inv+=q-d;end.push(inv)});
 const release=rec.slice(1).concat(0),load=release.map(q=>q*.25),overload=load.filter(x=>x>v.capacity).length;
 let html=table(["Week","Demand","Receipt","Ending stock","Release","Load (h)"],demand.map((d,i)=>["W"+(i+1),d,rec[i],end[i],release[i],{value:f1(load[i]),warn:load[i]>v.capacity}]));
 html+= '<p class="model-note">Release before horizon: '+rec[0]+' units. One-week replenishment lead time; each unit uses 0.25 labor-hours. Highlighted loads exceed available capacity.</p>';
 return {html,metrics:[["PLANNED RECEIPTS",f0(sum(rec)),"Units scheduled"],["CAPACITY OVERLOADS",overload,"Weeks above available hours"],["ENDING INVENTORY",end.at(-1),"Safety-stock target: 20"]],note:"Illustrative lot-multiple MRP-style plan. Gross demand is treated as one item, with no scheduled receipts or shortages; planned releases precede receipts by one week. Capacity is checked after netting, not constrained during the plan."}}
};
// 11: exact enumeration of a small permutation flow-shop, nonpreemptive maintenance.
{
 const jobs=[[12,15,9],[20,8,12],[10,22,11],[15,10,18],[8,13,16],[17,16,8]],orders=perm(range(jobs.length));
 const schedule=(order,start,dur)=>{let ready=[0,0,0],blocks=[[],[],[]];for(const j of order){let prev=0;for(let m=0;m<3;m++){let st=Math.max(ready[m],prev),t=jobs[j][m];if(m===1&&st<start+dur&&st+t>start)st=start+dur;let en=st+t;blocks[m].push({j,st,en});ready[m]=en;prev=en}}return {blocks,makespan:ready[2]}};
 models.pm={controls:[{id:"window",label:"Maintenance starts (min)",min:15,max:75,step:5,value:35},{id:"length",label:"Maintenance duration (min)",min:5,max:30,step:5,value:15},{id:"rule",label:"Job sequence",options:[["fifo","Original order"],["opt","Enumerate all sequences"]],value:"fifo"}],action:{label:"OPTIMIZE SEQUENCE",values:{rule:"opt"}},draw(v){
 let order=range(6),base=schedule(order,v.window,v.length),best=base;if(v.rule==="opt"){for(const o of orders){let c=schedule(o,v.window,v.length);if(c.makespan<best.makespan){best=c;order=o}}}
 let max=Math.max(base.makespan,best.makespan,v.window+v.length),X=t=>80+t/max*530,svgbody="";
 range(3).forEach(m=>{let y=58+m*62;svgbody+='<text x="10" y="'+(y+22)+'" class="node-label">M'+(m+1)+'</text><rect x="80" y="'+y+'" width="530" height="35" fill="#172d3c" stroke="#314c61"/>'; if(m===1)svgbody+='<rect x="'+X(v.window)+'" y="'+y+'" width="'+(X(v.length)-X(0))+'" height="35" fill="#d88965" opacity=".9"><title>Maintenance</title></rect>';
 best.blocks[m].forEach(b=>{let x=X(b.st),width=X(b.en)-x;svgbody+='<rect x="'+x+'" y="'+y+'" width="'+width+'" height="35" fill="'+colors[b.j]+'" stroke="#0a1521"/><text x="'+(x+width/2)+'" y="'+(y+22)+'" text-anchor="middle" style="fill:#0a1521;font:10px var(--mono)">J'+(b.j+1)+'</text>'})});
 range(6).forEach(i=>{let t=max*i/5,x=X(t);svgbody+='<text x="'+x+'" y="263" text-anchor="middle" class="plot-label">'+Math.round(t)+'</text>'});
 return {html:svg(svgbody,"Flow-shop Gantt chart, maintenance on machine two",640,285)+legend([...range(6).map(i=>["J"+(i+1),colors[i]]),["Maintenance","#d88965"]]),metrics:[["MAKESPAN",best.makespan+" min","Last job completion"],["TIME SAVED",base.makespan-best.makespan+" min","Versus original sequence"],["JOB SEQUENCE",order.map(i=>i+1).join("–"),v.rule==="opt"?"Exact search (720 orders)":"Original order"]],note:"Six synthetic jobs, fixed three-machine route, zero release times and a fixed non-preemptive maintenance interval on machine 2. Exact enumeration minimizes makespan among permutation schedules in this example; it is not an original CPLEX result."}}
 };
}
// 12: exact small capacitated routing problem via partition of permutations.
{
 const points=[[50,50],[10,22],[27,88],[63,84],[85,62],[92,18],[38,9]],dem=[0,3,4,2,4,3,2],orders=perm([1,2,3,4,5,6]),dist=(a,b)=>Math.hypot(points[a][0]-points[b][0],points[a][1]-points[b][1]);
 function solve(cap){let best=null;for(const o of orders){for(let mask=0;mask<32;mask++){let routes=[[0]],load=0,ok=true;for(let i=0;i<o.length;i++){let j=o[i];load+=dem[j];if(load>cap){ok=false;break}routes.at(-1).push(j);if(i===5||mask&(1<<i)){routes.at(-1).push(0);if(i!==5)routes.push([0]);load=0}}if(!ok)continue;let d=sum(routes.map(r=>sum(r.slice(1).map((j,i)=>dist(r[i],j))))),cost=d+routes.length*20;if(!best||cost<best.cost-1e-8)best={routes,d,cost}}}return best}
 models.routing={controls:[{id:"cap",label:"Vehicle capacity (units)",min:7,max:18,step:1,value:9}],draw(v){let b=solve(v.cap);const X=p=>60+p[0]*5.2,Y=p=>40+p[1]*2.5;let s="";
 b.routes.forEach((r,i)=>{let pts=r.map(j=>X(points[j])+","+Y(points[j])).join(" ");s+='<polyline points="'+pts+'" fill="none" stroke="'+colors[i]+'" stroke-width="3" stroke-linejoin="round" class="subtle-line"/>'});
 points.forEach((p,i)=>{s+='<circle cx="'+X(p)+'" cy="'+Y(p)+'" r="'+(i===0?10:7)+'" fill="'+(i===0?"#ffc281":"#8bbce0")+'" stroke="#071522"/><text x="'+X(p)+'" y="'+(Y(p)-14)+'" text-anchor="middle" class="plot-label">'+(i===0?"DEPOT":"C"+i+" ("+dem[i]+")")+'</text>'});
 return {html:svg(s,"Capacitated vehicle delivery routes and customer loads",640,320)+legend(b.routes.map((r,i)=>["Route "+(i+1)+" · "+sum(r.map(j=>dem[j]))+" units",colors[i]])),metrics:[["VEHICLES",b.routes.length,"Every customer served once"],["DISTANCE",f1(b.d),"Euclidean distance units"],["COST SCORE",f1(b.cost),"Distance + 20 per vehicle"]],note:"Synthetic six-customer network. Enumerates every customer permutation and partition into routes, requiring each load ≤ vehicle capacity; the objective adds a fixed vehicle cost to total distance. Routes start and end at the depot."}}
 }
}
// 13: integer product-mix optimization.
models.mix={controls:[{id:"labor",label:"Labor capacity (hours)",min:20,max:100,step:5,value:60},{id:"machine",label:"Machine capacity (hours)",min:20,max:100,step:5,value:55}],draw(v){let best={a:0,b:0,p:0};for(let a=0;a<=v.labor/3;a++){for(let b=0;b<=v.machine/4;b++){if(3*a+b<=v.labor&&2*a+4*b<=v.machine&&80*a+100*b>best.p)best={a,b,p:80*a+100*b}}}
 return {html:bars([{label:"Labor",value:100*(3*best.a+best.b)/v.labor,text:f1(100*(3*best.a+best.b)/v.labor)+"%",kind:"good"},{label:"Machine",value:100*(2*best.a+4*best.b)/v.machine,text:f1(100*(2*best.a+4*best.b)/v.machine)+"%",kind:"good"}],100)+table(["Product","Units","Labor h/unit","Machine h/unit","Margin/unit"],[["A",best.a,3,2,"$80"],["B",best.b,1,4,"$100"]]),metrics:[["PRODUCT A",best.a,"Units selected"],["PRODUCT B",best.b,"Units selected"],["CONTRIBUTION","$"+f0(best.p),"Maximum modeled contribution"]],note:"Synthetic resource allocation. Maximize 80A + 100B subject to 3A + B ≤ labor, 2A + 4B ≤ machine capacity, and nonnegative integer quantities. Exhaustive enumeration solves this bounded model exactly."}}
};
// 14: multimodal shipping scenario, capacity and fixed-cost tradeoff.
models.multimodal={controls:[{id:"volume",label:"Shipment volume (vehicles)",min:50,max:1000,step:50,value:300},{id:"fixed",label:"Fixed sailing cost ($)",min:10000,max:60000,step:5000,value:30000}],draw(v){const n=v.volume,road=240*n,sea=v.fixed+140*n,best=sea<road?"MULTIMODAL":road<sea?"ROAD":"BREAK-EVEN";
 return {html:bars([{label:"Direct road",value:road,text:"$"+f0(road)},{label:"Road + sea",value:sea,text:"$"+f0(sea),kind:"good"}],Math.max(road,sea))+table(["Route","Cost / vehicle","Transit assumption"],[["Direct road","$"+f2(road/n),"2 days"],["Road + sea","$"+f2(sea/n),"4 days"]]),metrics:[["LOWER COST",best,"Modeled cost only"],["COST DIFFERENCE","$"+f0(Math.abs(road-sea)),"Between both options"],["BREAK-EVEN",Math.ceil(v.fixed/100),"Vehicles at equal cost (rounded up)"]],note:"Synthetic cost comparison; direct road = $240/vehicle; combined road and sea = fixed voyage cost + $140/vehicle. One sailing with sufficient capacity is assumed. The longer sea lead time, emissions, port constraints and service reliability are not monetized here."}}
};
// 15: stochastic queue simulation at factory workcenter, common random numbers.
{
 function rng(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed+1)/4294967297}}
 function simulate(arrival,service,servers){const r=rng(2026),free=Array(servers).fill(0),jobs=[],H=480;let t=0;while(true){t-=arrival*Math.log(r());if(t>H)break;const d=-service*Math.log(r()),k=free.indexOf(Math.min(...free)),st=Math.max(t,free[k]),end=st+d;free[k]=end;jobs.push({t,st,end})}let done=jobs.filter(j=>j.end<=H),wait=avg(jobs.filter(j=>j.st<=H).map(j=>j.st-j.t)),util=sum(jobs.map(j=>Math.max(0,Math.min(j.end,H)-j.st)))/(servers*H),q=range(17).map(i=>jobs.filter(j=>j.t<=i*30&&j.st>i*30).length);return {done:done.length,wait,util,q,wip:jobs.length-done.length}}
 models.queue={controls:[{id:"arrival",label:"Mean interarrival (min)",min:2,max:8,step:1,value:4},{id:"service",label:"Mean process time (min)",min:3,max:10,step:1,value:6},{id:"servers",label:"Parallel machines",min:1,max:4,step:1,value:2}],draw(v){let r=simulate(v.arrival,v.service,v.servers);
 return {html:linechart([{label:"Waiting jobs",values:r.q,color:"#8bbce0"}],range(17).map(i=>i*30),{min:0,max:Math.max(1,...r.q),tick:f0,label:"Queue length during eight-hour simulation"}),metrics:[["COMPLETED JOBS",r.done,"By end of 480-minute run"],["AVERAGE WAIT",f1(r.wait)+" min","For jobs started by shift end"],["UTILIZATION",f1(r.util*100)+"%","Observed machine busy time"]],note:"Synthetic discrete-event model: Poisson arrivals and exponential processing, FCFS queue, deterministic seeded random numbers, empty initial system and eight-hour horizon. Unfinished WIP at shift end: "+r.wip+". One sample path—not a steady-state or multi-replication estimate."}}
 }
}
// 16: standard-time study of synthetic operations.
models.time={controls:[{id:"rating",label:"Performance rating (%)",min:80,max:120,step:5,value:100},{id:"allow",label:"Allowance (% of standard time)",min:5,max:25,step:5,value:15}],draw(v){let obs=[12.4,18.2,15.5,9.8,7.2],labels=["Pick / position","Fit assembly","Fasten","Inspect","Pack"],normal=sum(obs)*v.rating/100,standard=normal/(1-v.allow/100);return {html:bars(obs.map((x,i)=>({label:labels[i],value:x,text:f1(x)+"s"})),Math.max(...obs))+table(["Step","Observed sec","Normal sec"],obs.map((x,i)=>[labels[i],f1(x),f1(x*v.rating/100)])),metrics:[["OBSERVED CYCLE",f1(sum(obs))+" s","Sum of element means"],["STANDARD TIME",f1(standard)+" s","Normal / (1 − allowance)"],["PLANNED OUTPUT",f1(3600/standard)+"/h","Ideal equivalent standard"]],note:"Illustrative work measurement—not a real employee observation. Normal time = observed × performance rating. Allowance is defined here as a portion of standard time, giving standard = normal/(1−allowance)."}}
};
// 17: SPC control chart, known process sigma.
{
 const offsets=[-.012,.006,.001,-.014,.017,-.008,.013,-.018,.009,-.002,.008,.012,-.004,.018,-.01];
 models.spc={controls:[{id:"drift",label:"Process mean drift (mm)",min:0,max:.12,step:.01,value:.06},{id:"sigma",label:"Process sigma (mm)",min:.025,max:.06,step:.005,value:.04}],draw(v){const n=5,target=10,s=v.sigma,lim=3*s/Math.sqrt(n),data=offsets.map((x,i)=>target+x*(s/.04)+(i>=9?v.drift:0)),out=data.filter(x=>Math.abs(x-target)>lim).length,center=avg(data),cp=.2/(6*s),cpk=Math.min(10.1-center,center-9.9)/(3*s);
 return {html:linechart([{label:"Subgroup mean",values:data,color:"#8bbce0"},{label:"UCL",values:data.map(()=>target+lim),color:"#ffc281",dashed:true},{label:"Target",values:data.map(()=>target),color:"#8bdbb5",dashed:true},{label:"LCL",values:data.map(()=>target-lim),color:"#ffc281",dashed:true}],range(data.length).map(i=>"S"+(i+1)),{tick:f2,label:"Control chart with known sigma and subgroup size five"}),metrics:[["OUTSIDE LIMITS",out,"Subgroup means beyond ±3σ/√5"],["POTENTIAL Cp",f2(cp),"Specification: 9.90–10.10 mm"],["INDICATIVE Cpk",f2(cpk),"Using scenario mean and known sigma"]],note:"Synthetic subgroup means, known sigma and subgroup size 5. Control limits are not specification limits. "+(out>0?"Special-cause signal detected: do not interpret Cpk as proof of a stable capable process.":"No point exceeds the control limits; other stability rules would still need checking.")}}
 }
}
// 18: rolling forecasts; train 8 observations, evaluate last four one-step-ahead.
models.forecast={controls:[{id:"method",label:"Forecast rule",options:[["ma","3-period moving average"],["es","Exponential smoothing"]],value:"ma"},{id:"alpha",label:"Smoothing alpha (ES only)",min:.1,max:.9,step:.1,value:.4}],draw(v){let d=[88,94,97,93,108,112,107,120,118,135,128,140],pred=Array(d.length+1).fill(null);if(v.method==="ma"){for(let i=3;i<=d.length;i++)pred[i]=avg(d.slice(i-3,i))}else{pred[1]=d[0];for(let i=2;i<=d.length;i++)pred[i]=v.alpha*d[i-1]+(1-v.alpha)*pred[i-1]}
 let errors=d.slice(8).map((x,i)=>Math.abs(x-pred[8+i]));
 return {html:linechart([{label:"Observed demand",values:[...d,null],color:"#8bbce0"},{label:"Forecast",values:pred,color:"#ffc281"}],range(13).map(i=>i===12?"NEXT":"W"+(i+1)),{label:"Observed and predicted weekly demand"}),metrics:[["NEXT FORECAST",f1(pred[12]),"Units for next period"],["HOLDOUT MAE",f1(avg(errors)),"Last four one-step errors"],["HOLDOUT MAPE",f1(avg(errors.map((x,i)=>x/d[8+i]))*100)+"%","Last four actuals"]],note:"Synthetic demand series. Weeks 9–12 are one-step-ahead evaluation periods; each observed week becomes available before the next forecast. Moving average uses three observations; exponential smoothing uses the selected alpha."}}
};
// 19: EOQ, reorder point, explicit service assumptions.
models.inventory={controls:[{id:"demand",label:"Average daily demand",min:30,max:100,step:5,value:60},{id:"lead",label:"Lead time (workdays)",min:1,max:7,step:1,value:4},{id:"service",label:"Cycle service target",options:[["1.282","90%"],["1.645","95%"],["2.326","99%"]],value:"1.645"}],draw(v){let d=v.demand,year=d*260,Q=Math.round(Math.sqrt(2*year*75/6)),ss=Math.ceil(+v.service*15*Math.sqrt(v.lead)),rop=Math.ceil(d*v.lead+ss),cycle=Q/d;
 const xs=range(11).map(i=>i*cycle/10),stock=xs.map(t=>ss+Q-t*d);
 return {html:linechart([{label:"On-hand stock (expected)",values:stock,color:"#8bbce0"},{label:"Reorder point",values:stock.map(()=>rop),color:"#ffc281",dashed:true},{label:"Safety stock",values:stock.map(()=>ss),color:"#8bdbb5",dashed:true}],xs.map(x=>f1(x)),{min:0,tick:f0,label:"Expected inventory cycle, order point and safety stock"}),metrics:[["ECONOMIC ORDER QTY",Q,"Units per replenishment"],["REORDER POINT",rop,"Expected lead-time demand + buffer"],["SAFETY STOCK",ss,"Units under normal-demand assumption"]],note:"Synthetic steady-demand inventory policy; 260 working days/year, order cost $75, holding cost $6/unit/year, daily demand standard deviation 15. Safety stock assumes independent normal daily demand and deterministic lead time; target is cycle service level, not fill rate. Chart shows expected demand, not a stockout simulation."}}
};
// 20: illustrative unsupervised sensor clustering, deterministic algorithm.
{
 let points=[];const centers=[[1,1],[3,6],[6,3],[8,7]];for(let k=0;k<4;k++){for(let i=0;i<18;i++){let t=(i*2.39996+k*.7),r=.18+.065*i;points.push([centers[k][0]+Math.cos(t)*r,centers[k][1]+Math.sin(t)*r*.8])}}
 function kmeans(k){let means=[...range(k).map(i=>points[Math.floor(i*points.length/k)].slice())],labels=[];for(let iter=0;iter<25;iter++){labels=points.map(p=>means.map(c=>Math.hypot(c[0]-p[0],c[1]-p[1])).reduce((b,d,i,a)=>d<a[b]?i:b,0));means=means.map((c,i)=>{let group=points.filter((_,j)=>labels[j]===i);return group.length?[avg(group.map(p=>p[0])),avg(group.map(p=>p[1]))]:c})}labels=points.map(p=>means.map(c=>Math.hypot(c[0]-p[0],c[1]-p[1])).reduce((b,d,i,a)=>d<a[b]?i:b,0));return {means,labels,sse:sum(points.map((p,i)=>{let c=means[labels[i]];return (p[0]-c[0])**2+(p[1]-c[1])**2}))}}
 models.cluster={controls:[{id:"k",label:"Number of clusters",min:2,max:6,step:1,value:4}],draw(v){let r=kmeans(v.k),X=x=>48+56*x,Y=y=>282-30*y,s='<path class="axis" d="M48,28V282H605" fill="none"/><text x="320" y="311" text-anchor="middle" class="plot-label">SYNTHETIC SENSOR FEATURE 1</text><text x="13" y="155" transform="rotate(-90,13,155)" text-anchor="middle" class="plot-label">FEATURE 2</text>';
 points.forEach((p,i)=>s+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="5" fill="'+colors[r.labels[i]]+'" opacity=".9"/>');r.means.forEach((p,i)=>s+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="10" fill="none" stroke="'+colors[i]+'" stroke-width="2.5"/><path d="M'+(X(p[0])-6)+','+Y(p[1])+'h12M'+X(p[0])+','+(Y(p[1])-6)+'v12" stroke="#fff"/>');
 return {html:svg(s,"Synthetic two-feature sensor records clustered by K-means",640,325)+legend(range(v.k).map(i=>["Cluster "+(i+1),colors[i]])),metrics:[["SENSOR RECORDS",points.length,"Synthetic two-feature points"],["CLUSTERS",v.k,"Requested K"],["WITHIN-CLUSTER SSE",f1(r.sse),"Lower for compact clusters"]],note:"The browser runs K-means on synthetic two-dimensional records with deterministic initial centroids and up to 25 updates. It illustrates clustering mechanics, not the original activity data or actual recorded PCA coordinates."}}
 }
}
// Renderer: no external libraries or remote datasets.
const key=document.body.dataset.model,model=models[key];
if(model){
 const controls=$("model-controls"),state={};let inputs={};
 for(const c of model.controls){state[c.id]=c.value;const wrap=document.createElement("div");wrap.className="lab-control model-control";const label=document.createElement("label");label.htmlFor="control-"+c.id;label.append(document.createTextNode(c.label+" "));const out=document.createElement("strong");out.id="value-"+c.id;label.append(out);let input=document.createElement(c.options?"select":"input");input.id=label.htmlFor;
 if(c.options){for(const [value,text] of c.options){let op=document.createElement("option");op.value=value;op.textContent=text;input.append(op)}}else{input.type="range";input.min=c.min;input.max=c.max;input.step=c.step}input.value=c.value;inputs[c.id]={input,out,definition:c};wrap.append(label,input);controls.append(wrap);
 input.addEventListener(c.options?"change":"input",refresh)
 }
 if(model.action){const b=document.createElement("button");b.type="button";b.id="model-action";b.textContent=model.action.label+" ↗";b.addEventListener("click",()=>{for(const [id,value] of Object.entries(model.action.values))inputs[id].input.value=value;refresh()});controls.append(b)}
 const reset=document.createElement("button");reset.id="model-reset";reset.type="button";reset.textContent="RESET";reset.addEventListener("click",()=>{for(const c of model.controls)inputs[c.id].input.value=c.value;refresh()});controls.append(reset);
 function refresh(){for(const [id,{input,out,definition}] of Object.entries(inputs)){state[id]=definition.options?input.value:Number(input.value);out.textContent=definition.options?"":String(input.value)}
 const result=model.draw(state);$("model-visual").innerHTML=result.html;$("model-metrics").replaceChildren(...result.metrics.map(([title,value,description])=>{const c=document.createElement("div");c.className="lab-metric";let s=document.createElement("span"),b=document.createElement("strong"),p=document.createElement("p");s.textContent=title;b.textContent=value;p.textContent=description;c.append(s,b,p);return c}));$("model-note").textContent=result.note;document.body.dataset.ready="true"}
 refresh()
}
