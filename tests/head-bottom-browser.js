async page => {
  await page.goto('http://127.0.0.1:5173/');
  const result=await page.evaluate(async()=>{
    const T=await import('/node_modules/three/build/three.module.js');
    const {skinTexture}=await import('/src/engine/skin.ts');
    const {createMinecraftRig}=await import('/src/engine/rig.ts');
    const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
    const ctx=canvas.getContext('2d');
    for(const u of [16,48])for(const [x,y,color] of [[0,0,'#ffff00'],[4,0,'#0000ff'],[0,4,'#ff0000'],[4,4,'#00ff00']]){ctx.fillStyle=color;ctx.fillRect(u+x,y,4,4);}
    const texture=skinTexture(canvas),rig=createMinecraftRig(texture,false,true);
    const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});renderer.setSize(256,256);renderer.outputColorSpace=T.SRGBColorSpace;
    const camera=new T.OrthographicCamera(-5,5,5,-5,.1,100);camera.position.set(0,-20,0);camera.up.set(0,0,1);camera.lookAt(0,0,0);
    const target=new T.WebGLRenderTarget(256,256);target.texture.colorSpace=T.SRGBColorSpace;
    const images=[],checks=[];
    const expected=[[64,192,[255,0,0]],[192,192,[0,255,0]],[64,64,[255,255,0]],[192,64,[0,0,255]]];
    for(const [index,source] of rig.meshes.filter(m=>m.parent===rig.head).entries()){
      const scene=new T.Scene(),mesh=new T.Mesh(source.geometry.clone(),new T.MeshBasicMaterial({map:texture}));scene.add(mesh);
      // Reproduce the old mapping as a control: it must visibly swap front/back.
      const uv=mesh.geometry.attributes.uv;const original=Array.from(uv.array);
      for(const before of [true,false]){
        uv.array.set(original);if(before)for(let i=12;i<16;i++)uv.setY(i,2-8/64-uv.getY(i));uv.needsUpdate=true;
        renderer.setRenderTarget(target);renderer.render(scene,camera);
        const samples=expected.map(([x,y,color])=>{const pixel=new Uint8Array(4);renderer.readRenderTargetPixels(target,x,y,1,1,pixel);return {actual:Array.from(pixel).slice(0,3),expected:color};});
        const correct=samples.every(s=>s.actual.every((v,i)=>Math.abs(v-s.expected[i])<3));
        if(correct===before)throw new Error('Incorrect '+(index?'outer':'base')+' head bottom '+JSON.stringify({before,samples}));
        renderer.setRenderTarget(null);renderer.render(scene,camera);images.push({label:(index?'Outer layer':'Base head')+' · '+(before?'Before':'Corrected'),url:renderer.domElement.toDataURL()});
      }
      checks.push((index?'Outer head layer':'Base head')+': four asymmetric corner colors match front/back and left/right');mesh.geometry.dispose();mesh.material.dispose();
    }
    const overlay=document.createElement('div');overlay.id='head-uv-proof';overlay.style.cssText='position:fixed;inset:0;z-index:10000;background:#181b22;color:white;padding:28px;font:18px sans-serif;display:flex;align-items:center;justify-content:center;gap:22px';
    for(const {label,url} of images){const card=document.createElement('div');card.innerHTML='<h3>'+label+'</h3><p>FRONT / CHIN EDGE ↑</p>';const image=document.createElement('img');image.src=url;card.append(image);overlay.append(card);}document.body.append(overlay);
    target.dispose();renderer.dispose();texture.dispose();return checks;
  });
  await page.screenshot({path:'head-underside-verification.png'});
  return result;
}
