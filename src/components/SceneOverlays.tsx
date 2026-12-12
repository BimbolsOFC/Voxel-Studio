import type {SceneOverlay} from '../engine/overlays';
export default function SceneOverlays({items}:{items:SceneOverlay[]}){
 return <div className="scene-overlays" aria-label="Scene overlays">{items.filter(o=>o.visible).map(o=><div key={o.id} data-overlay-id={o.id} className="scene-overlay" style={{left:o.x+'%',top:o.y+'%',width:Math.min(o.width,100-o.x)+'%',opacity:o.opacity,color:o.color,fontSize:(o.fontSize/12.8)+'cqw'}}>{o.kind==='text'?<span>{o.text}</span>:<img src={o.image} alt={o.name} draggable={false}/>}</div>)}</div>;
}
