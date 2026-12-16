    // The CSS silver sculpture remains visible if this optional 3D module cannot load.
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      try{
        const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
        const canvas=document.getElementById('sculpture');const parent=canvas.parentElement;
        const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
        renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.5;
        const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,0,11);
        // Custom studio-light environment yields metal reflections without image assets.
        const room=new THREE.Scene();room.background=new THREE.Color(0x10151d);
        const panels=[{x:-6,y:1,z:4,w:3,h:10,rx:0,ry:.55,c:0xffffff},{x:6,y:2,z:3,w:3,h:10,rx:0,ry:-.55,c:0xb5d7ff},{x:0,y:7,z:2,w:10,h:3,rx:.6,ry:0,c:0xf1f6ff},{x:1,y:-7,z:2,w:12,h:2,rx:-.45,ry:0,c:0x9eb7d5},{x:-2,y:1,z:-6,w:8,h:9,rx:0,ry:0,c:0x708096}];
        panels.forEach(v=>{let m=new THREE.Mesh(new THREE.PlaneGeometry(v.w,v.h),new THREE.MeshBasicMaterial({color:v.c,side:THREE.DoubleSide}));m.position.set(v.x,v.y,v.z);m.rotation.set(v.rx,v.ry,0);room.add(m);});
        const env=new THREE.PMREMGenerator(renderer).fromScene(room,.05);scene.environment=env.texture;
        const group=new THREE.Group();scene.add(group);
        const silver=new THREE.MeshPhysicalMaterial({color:0xabb6c5,metalness:1,roughness:.17,envMapIntensity:1.8,clearcoat:1,clearcoatRoughness:.13});
        const sculpture=new THREE.Mesh(new THREE.TorusKnotGeometry(2.0,.46,300,30,2,3),silver);group.add(sculpture);
        const accent=new THREE.Mesh(new THREE.TorusGeometry(3.02,.013,8,200),new THREE.MeshBasicMaterial({color:0x8aacc7,transparent:true,opacity:.43}));accent.rotation.set(.5,.28,.55);group.add(accent);
        const accent2=new THREE.Mesh(new THREE.TorusGeometry(2.63,.009,8,200),new THREE.MeshBasicMaterial({color:0xe9f3ff,transparent:true,opacity:.26}));accent2.rotation.set(-.2,1.05,-.5);group.add(accent2);
        const points=[];for(let i=0;i<85;i++){const a=i*2.39996,r=3.5+Math.sin(i*12.35)*.65;points.push(r*Math.cos(a),r*Math.sin(a),((i*17)%43)/30- .7)}
        const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));const stars=new THREE.Points(geometry,new THREE.PointsMaterial({color:0xd8e6f5,size:.026,transparent:true,opacity:.6}));group.add(stars);
        scene.add(new THREE.AmbientLight(0xffffff,.28));const key=new THREE.DirectionalLight(0xe3f3ff,3.1);key.position.set(-3,5,6);scene.add(key);const fill=new THREE.PointLight(0x89b5e3,50,18);fill.position.set(3,-1,4);scene.add(fill);
        let mx=0,my=0,visible=true;document.addEventListener('pointermove',e=>{mx=(e.clientX/window.innerWidth-.5)*.3;my=(e.clientY/window.innerHeight-.5)*.18;},{passive:true});document.addEventListener('visibilitychange',()=>{visible=!document.hidden;});
        function size(){const w=parent.clientWidth,h=parent.clientHeight;if(w===0||h===0)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();group.scale.setScalar(window.innerWidth<700?.83:1);}
        size();window.addEventListener('resize',size,{passive:true});
        const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);if(!visible)return;const t=clock.getElapsedTime();group.rotation.y+=(mx-group.rotation.y)*.015;group.rotation.x+=(my-group.rotation.x)*.015;sculpture.rotation.y=t*.11;sculpture.rotation.x=t*.085;sculpture.rotation.z=.21*Math.sin(t*.23);group.position.y=.17*Math.sin(t*.65);accent.rotation.z=.55+t*.055;accent2.rotation.y=1.05+t*.04;renderer.render(scene,camera);}animate();
        document.getElementById('sculpture-fallback').style.opacity='0';document.getElementById('orb-ring').style.opacity='0';
      }catch(err){console.warn('3D animation unavailable; showing decorative fallback.',err);}
    }
