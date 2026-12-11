/* ============================================================
   FGP TECHNOLOGIES — GLOBO 3D
   Globo wireframe com paralelos e meridianos.
   ============================================================ */
export async function initTechGlobe(){
  const canvas=document.getElementById('techGlobe');
  const wrap=canvas?.closest('.globe-canvas-wrap');
  if(!canvas||!wrap) return;

  const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let renderer,scene,camera,globe,frame=0,observer,resizeObserver;
  let isVisible=true;
  const fallback=()=>wrap.classList.add('no-webgl');

  try{
    // Carregamento sob demanda: falha da CDN não impede o restante do site.
    const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
    renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
    renderer.setSize(wrap.clientWidth||480,wrap.clientHeight||480,false);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    scene=new THREE.Scene();
    camera=new THREE.PerspectiveCamera(34,1,.1,100);
    camera.position.set(0,0,5.4);

    globe=new THREE.Group();
    scene.add(globe);

    const radius=1.55;
    const lineMaterial=new THREE.LineBasicMaterial({
      color:0x54c9f5,
      transparent:true,
      opacity:.72,
      depthWrite:false
    });

    // Paralelos: círculos de latitude, incluindo os próximos aos polos.
    for(let i=-6;i<=6;i++){
      const latitude=(i/7)*(Math.PI/2);
      const ringRadius=radius*Math.cos(latitude);
      const y=radius*Math.sin(latitude);
      const points=[];
      for(let j=0;j<160;j++){
        const angle=(j/160)*Math.PI*2;
        points.push(new THREE.Vector3(Math.cos(angle)*ringRadius,y,Math.sin(angle)*ringRadius));
      }
      const geometry=new THREE.BufferGeometry().setFromPoints(points);
      globe.add(new THREE.LineLoop(geometry,lineMaterial));
    }

    // Meridianos: arcos completos distribuídos ao redor do eixo polar.
    for(let i=0;i<18;i++){
      const longitude=(i/18)*Math.PI*2;
      const points=[];
      for(let j=0;j<180;j++){
        const latitude=(-Math.PI/2)+(j/179)*Math.PI;
        points.push(new THREE.Vector3(
          radius*Math.cos(latitude)*Math.cos(longitude),
          radius*Math.sin(latitude),
          radius*Math.cos(latitude)*Math.sin(longitude)
        ));
      }
      const geometry=new THREE.BufferGeometry().setFromPoints(points);
      globe.add(new THREE.Line(geometry,lineMaterial));
    }

    // Pontos luminosos discretos simbolizam nós de conexão.
    const nodePositions=[];
    const nodeCount=34;
    for(let i=0;i<nodeCount;i++){
      const y=1-(i/(nodeCount-1))*2;
      const ring=Math.sqrt(1-y*y);
      const theta=Math.PI*(1+Math.sqrt(5))*i;
      nodePositions.push(
        radius*1.006*Math.cos(theta)*ring,
        radius*1.006*y,
        radius*1.006*Math.sin(theta)*ring
      );
    }
    const nodeGeometry=new THREE.BufferGeometry();
    nodeGeometry.setAttribute('position',new THREE.Float32BufferAttribute(nodePositions,3));
    const nodes=new THREE.Points(nodeGeometry,new THREE.PointsMaterial({
      color:0x8cefe3,size:.035,transparent:true,opacity:.9,sizeAttenuation:true
    }));
    globe.add(nodes);

    const atmosphere=new THREE.Mesh(
      new THREE.SphereGeometry(radius*1.025,48,32),
      new THREE.MeshBasicMaterial({color:0x1a8fd0,transparent:true,opacity:.035,side:THREE.BackSide})
    );
    globe.add(atmosphere);

    const resize=()=>{
      const width=Math.max(1,wrap.clientWidth);
      const height=Math.max(1,wrap.clientHeight);
      renderer.setSize(width,height,false);
      camera.aspect=width/height;
      camera.updateProjectionMatrix();
    };
    resize();
    if('ResizeObserver' in window){
      resizeObserver=new ResizeObserver(resize);
      resizeObserver.observe(wrap);
    }else{
      window.addEventListener('resize',resize,{passive:true});
    }

    if('IntersectionObserver' in window){
      observer=new IntersectionObserver(entries=>{
        isVisible=entries[0]?.isIntersecting??true;
      },{threshold:0.05});
      observer.observe(wrap);
    }

    const render=()=>{
      if(!isVisible||document.hidden){frame=0;return;}
      if(!reducedMotion){
        globe.rotation.y+=.0018;
        globe.rotation.x=Math.sin(performance.now()*.00018)*.045;
      }
      renderer.render(scene,camera);
      if(!reducedMotion) frame=requestAnimationFrame(render);
      else frame=0;
    };
    render();

    document.addEventListener('visibilitychange',()=>{
      if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}
      else if(!document.hidden&&!frame&&isVisible)render();
    });
  }catch(error){
    console.warn('[FGP][Globe] WebGL indisponível; usando alternativa visual.',error);
    renderer?.dispose?.();
    fallback();
  }
}
