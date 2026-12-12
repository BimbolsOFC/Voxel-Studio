export interface HeadAnchor {x:number;y:number;width:number;aspect:number}
export interface NametagPacket {username:string;height:number;size:number;opacity:number;backgroundOpacity:number;mirror:boolean;smoothing:number;anchor:HeadAnchor|null}
export function parseNametag(value:unknown):NametagPacket|null;
