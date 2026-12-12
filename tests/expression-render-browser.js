async page=>{
 await page.goto('http://127.0.0.1:5188/?phone');
 return await page.evaluate(async()=>{
  const {SkinFaceLayer}=await import('/src/engine/face.ts'),{defaultSkin}=await import('/src/engine/skin.ts'),{settingsSchema}=await import('/src/state.ts'),{expressionCoefficients}=await import('/src/engine/facial.ts');
  const layer=new SkinFaceLayer(defaultSkin()),s=settingsSchema.parse({}),r=s.faceRegions.mouth;
  const options=mouth=>settingsSchema.parse({...s,expressionEdits:{Neutral:{mouth}}});
  const at=(x,y)=>Array.from(layer.texture.image.getContext('2d').getImageData(x,y,1,1).data);
  try{
   layer.update({},'Neutral',1,options('open'));if(at(r.x*8+4,(r.y+r.h)*8+2)[3]!==255)throw Error('Forced-open editor state did not expand the mouth');
   layer.update({jawOpen:1},'Neutral',1,options('closed'));if(at(r.x*8+4,(r.y+r.h)*8+2)[3]!==0)throw Error('Closed override retained open pixels');
   layer.update(expressionCoefficients({},'Happy'),'Happy',1,s);const edge=at(r.x*8+1,r.y*8+1),middle=at((r.x+r.w/2)*8,r.y*8+1),bottom=at((r.x+r.w/2)*8,r.y*8+6);if(edge.slice(0,3).join()===middle.slice(0,3).join()||bottom.slice(0,3).join()!==edge.slice(0,3).join())throw Error('Smile did not render inside its configured pixel region');
   layer.update({jawOpen:.9,mouthSmileLeft:.9},'Happy',1,s);if(at(r.x*8+4,(r.y+r.h)*8+2)[3]!==255)throw Error('Smiling suppressed speaking mouth opening');
   return {checks:['forced-open mouth editor expands without camera data','closed override clears previously expanded pixels','manual smile uses original skin colors inside its configured mouth region','speaking mouth remains open while smiling'],physicalCamera:false};
  }finally{layer.dispose();}
 });
}
