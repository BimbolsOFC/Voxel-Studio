export type DeckCommand={kind:'expression';value:'Auto'|'Neutral'|'Happy'|'Angry'|'Sad'|'Surprised'|'Confused'|'Embarrassed'|'Laughing'|'Sleeping'}|{kind:'animation';value:'Idle'|'Wave'|'Dance'|'Laugh'|'Surprise'}|{kind:'camera';value:'head'|'upper'|'half'|'full'}|{kind:'minecraftCamera';value:'gameplay'|'front'|'third'|'shoulder'|'orbit'|'fixed'|'studio'}|{kind:'background';value:'studio'|'transparent'|'green'|'color'}|{kind:'obs';value:'recordStart'|'recordStop'|'streamStart'|'streamStop'}|{kind:'recenter'|'tracking'|'mute'|'avatarNext'|'sceneNext'|'obsSceneNext'};
export function parseDeckCommand(input:unknown):DeckCommand|null;
export function validDeckId(id:unknown):id is string;
export const deckChoices:Record<string,string[]>;
