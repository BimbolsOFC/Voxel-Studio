async page => {
  await page.goto('http://127.0.0.1:5173/');
  return await page.evaluate(async()=>{
    const T=await import('/node_modules/three/build/three.module.js');
    const {GLTFExporter}=await import('/node_modules/three/examples/jsm/exporters/GLTFExporter.js');
    const {Avatar}=await import('/src/engine/avatar.ts');
    const {defaults,idlePose}=await import('/src/state.ts');
    const root=new T.Group();const head=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:'#b1ee8b'}));head.name='head';head.position.y=1;root.add(head);
    const q0=new T.Quaternion(),q1=new T.Quaternion().setFromEuler(new T.Euler(0,.6,0));
    const clip=new T.AnimationClip('nod',1,[new T.QuaternionKeyframeTrack('head.quaternion',[0,.5,1],[...q0.toArray(),...q1.toArray(),...q0.toArray()])]);
    const bytes=await new GLTFExporter().parseAsync(root,{binary:true,animations:[clip]});const blob=new Blob([bytes],{type:'model/gltf-binary'});
    const settings={...defaults,customModel:true,boneMap:{head:'head'}};const avatar=await Avatar.create(settings);const info=await avatar.loadModel(blob);const animationName=await avatar.loadAnimation(blob);
    for(let i=0;i<20;i++)avatar.update(.016,{pose:idlePose(),expression:'Neutral',animation:'Imported',animationAt:1000,mic:0,tracking:false,now:i*16,clock:1000+i*16});
    const nodes=[];avatar.root.traverse(o=>{if(o.name==='head')nodes.push(o);});const animated=nodes.some(n=>Math.abs(n.quaternion.y)>.05);
    avatar.dispose();head.geometry.dispose();head.material.dispose();
    if(!info.bones.includes('head')||!info.clips.includes('nod')||animationName!=='nod'||!animated)throw new Error('Custom model animation did not retarget/play correctly');
    return {bones:info.bones,clips:info.clips,animationName,animated};
  });
}
