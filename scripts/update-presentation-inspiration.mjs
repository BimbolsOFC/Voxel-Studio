// Focused second recovery-stage edit of the already updated native PPTX.
import fs from 'node:fs/promises';import path from 'node:path';import {pathToFileURL} from 'node:url';import {createRequire} from 'node:module';
const requireRuntime=createRequire(path.join(process.env.RUNTIME_NODE_MODULES,'__runtime__.cjs'));
const {FileBlob,PresentationFile}=await import(pathToFileURL(requireRuntime.resolve('@oai/artifact-tool')).href);
const skill=process.env.VOXEL_PRESENTATION_SKILL,{makeSpeakerNotesParagraphs,finalizePresentation}=await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')).href);
const root=process.cwd(),out=path.join(root,'docs/upgrade-2026-12-10/presentation'),source=path.join(root,'docs/inspiration-2026-12-12/presentation-source-before-modes.pptx'),build=path.resolve(root,'../../work/inspiration-20261212/presentation');
await fs.mkdir(path.join(build,'final-r3'),{recursive:true});
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const before=await p.inspect({select:'$.slides[*]',include:['id','index','elements.id','elements.kind','elements.name','elements.text','notes.text']});await fs.writeFile(path.join(build,'before.json'),JSON.stringify(before.records,null,2));
function replace(i,name,from,to){const matches=before.records[i].elements.filter(e=>e.name===name&&e.text===from);if(matches.length!==1)throw Error(`Missing ${name} on slide ${i+1}`);p.resolve(matches[0].id).text.replace(from,to);}
replace(3,'Title','Uma pose calibrada alimenta várias saídas','VTuber e Minecraft: uma pose, várias saídas');
replace(4,'Title','Ferramentas reunidas no estúdio','Três modos para a mesma aplicação');
replace(4,'Panel heading 0','Captura e calibração','Modo VTuber');
replace(4,'Feature 0','Cabeça, rosto e canais corporais.','Avatar 3D, rosto, corpo e mãos.');
replace(4,'Panel heading 1','Expressões','Modo Username');
replace(4,'Feature 1','Reconhecimento automático e edição por píxel.','Nametag sobre a pessoa, sem avatar.');
replace(4,'Panel heading 2','Captura por telemóvel','Modo Minecraft');
replace(4,'Feature 2','Captura, Stream Deck e troca de cenas.','Companions Fabric 26.2 e 26.3.');
replace(4,'Feature 3','Saída limpa e controlo OBS opcional.','Câmara limpa e nametag transparente.');
replace(9,'Skin detail','Biblioteca com favoritos, pesquisa, filtros e duplicação de avatares.','Biblioteca com favoritos, pesquisa, duplicação e nametag opcional.');
replace(10,'Title','Uma saída de avatar para a transmissão','Saídas limpas para a transmissão');
replace(10,'Subtitle','Cenas, sobreposições e controlo OBS por WebSocket','Avatar, câmara com nametag e sobreposição transparente');
replace(10,'Output detail','O renderizador da saída recebe a mesma pose calibrada do estúdio.','O modo Username tem saída limpa e nametag transparente para OBS.');
replace(12,'Test count','136','146');
replace(13,'Roadmap detail 0','Fabric 26.2/26.3, calibração, cenas, OBS opcional, diagnósticos e modo seguro.','Três modos, Fabric 26.2/26.3, calibração, cenas e OBS opcional.');
const image=before.records[4].elements.filter(e=>e.kind==='image');if(image.length!==1)throw Error('Missing feature screenshot');
const resolved=p.resolve(image[0].id),frame=resolved.frame;resolved.replace({blob:new Uint8Array(await fs.readFile(path.join(out,'Presentation-Assets/three-modes-avatar-nametag.png'))),contentType:'image/png',alt:'Interface real com seleção dos três modos e nametag do avatar; câmara desligada.'});resolved.frame=frame;resolved.crop={left:0,top:0,right:0,bottom:0};resolved.fit='contain';
const notes=before.records.map((s,index)=>{const parts=s.notes.text.split('\n\n\nFontes\n');if(parts.length!==2)throw Error('Invalid notes');return {index,cues:parts[0].replace(/^Notas\n/,'').split('\n'),sources:parts[1].split('\n')};});
notes[3].cues.push('Este diagrama representa a pose calibrada dos modos VTuber/Minecraft. Username é independente: acompanha a posição facial na imagem e não requer avatar, compensação de quaternion ou processo Minecraft.');
notes[4].cues.push('A seleção apresenta VTuber Mode, Username Mode e Minecraft Mode. VTuber/Minecraft reutilizam as ferramentas existentes. Username desmonta a captura do avatar e usa apenas o detetor facial local. Não abre a câmara automaticamente. Preferências do nametag são independentes das skins, modelos e calibração.');
notes[4].cues.push('O nametag usa glifos originais de píxeis, texto branco, placa preta translúcida, altura/tamanho/opacidade, suavização temporal, espelho e escala pelo tamanho aparente da cabeça. Não estima uma distância em metros. Desaparece com observações ausentes/antigas e reaparece suavemente.');
notes[4].sources.push('src/StudioModes.tsx, UsernameMode.tsx, engine/nametag.ts e pixel-font.ts; tests/nametag.test.ts e tests/username-browser.js.');
notes[4].sources.push('Presentation-Assets/three-modes-avatar-nametag.png e username-mode-camera-off.png: capturas reais sem câmara, sem pessoa dos vídeos de referência nem credenciais.');
notes[9].cues.push('O nametag opcional do avatar é um sprite 3D voltado para a câmara, com atenuação de perspetiva. Segue a cabeça do rig Minecraft integrado e reutiliza o nome do avatar. Pode ajustar altura/tamanho/opacidade. Ancoragem universal em GLB não é prometida.');
notes[9].sources.push('src/engine/avatar-nametag.ts e scene.ts; verificação real de píxeis WebGL em work/inspiration-20261212/username-browser-current.log.');
notes[10].cues.push('Em Username, a composição limpa contém o vídeo local e o nametag. Pode ser capturada pela função Window Capture do OBS; Esc repõe a interface. O Browser Source separado é transparente e contém só o nametag, para alinhar com uma câmara já configurada no OBS, com a mesma proporção e espelho. Nenhum frame da câmara é enviado pelo relay. A autenticação, os limites e a expiração de posição são obrigatórios.');
notes[10].sources.push('shared/nametag.mjs, server/index.mjs, NametagOutput.tsx e tests/nametag-relay.test.mjs.');
notes[12].cues[0]=notes[12].cues[0].replace('136 testes','146 testes').replace('60 testes Node','63 testes Node');
notes[12].cues.push('Sete grupos de interface usam inferência MediaPipe/WASM de produção sobre um vídeo de referência pré-gravado. Não injetam poses no código de produção. Verificam a deteção real, perda/recuperação, saída transparente, libertação de tracks e modos. Isto não é um ensaio com câmara física nem com a aplicação OBS real.');
notes[12].sources.push('work/inspiration-20261212/username-app-tests.log, final-node-tests.log, final-typescript.log, final-build.log e username-browser-current.log.');
notes[13].cues.push('Os requisitos dos vídeos são uma parte obrigatória de PROGRESS.md. A avaliação multipessoa é opcional e fica diferida: o detetor atual fornece uma face sem identidade estável. Não existe um controlo multipessoa fictício. Permanecem os requisitos originais de presets de expressões, modelos GLB, gravação e os ensaios físicos.');
notes[13].sources.push('PROGRESS.md, secção Inspiration-video requirements; docs/inspiration-2026-12-12/README.md.');
for(const n of notes){p.resolve(before.records[n.index].id).speakerNotes.text=makeSpeakerNotesParagraphs({cues:n.cues,sources:n.sources}).map(paragraph=>({...paragraph,runs:paragraph.runs?.map(run=>typeof run==='object'?{...run,run:run.run==='Notes'?'Notas':run.run==='Sources'?'Fontes':run.run}:run)}));}
await fs.writeFile(path.join(build,'Presentation-Notes.md'),'# Voxel Studio — notas do apresentador\n\nEstado local em 12 de dezembro de 2026. Não foi publicada uma nova versão.\n\n'+notes.map(n=>`## ${n.index+1}. ${before.records[n.index].elements.find(e=>e.name==='Title')?.text.replaceAll('\n',' ')}\n\n${n.cues.map(c=>'- '+c).join('\n')}\n\nFontes:\n\n${n.sources.map(c=>'- '+c).join('\n')}\n`).join('\n'));
for(let i=0;i<15;i++){const png=await p.export({slide:p.slides.items[i],format:'png',scale:1});await fs.writeFile(path.join(build,`slide-${String(i+1).padStart(2,'0')}.png`),new Uint8Array(await png.arrayBuffer()));}
const candidate=path.join(build,'candidate.pptx');await(await PresentationFile.exportPptx(p)).save(candidate);
const result=await finalizePresentation({workspaceDir:path.resolve(root,'../..'),candidatePath:candidate,finalPath:path.join(build,'final-r3/VoxelStudio-Presentation.pptx'),sourcePresentationPath:source,pythonExecutable:process.env.RUNTIME_PYTHON,integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--cover-role','preserve','--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry','--require-native-table-slide','9'],explicitTotalSlideCount:15,requiredNativeTableOwnerSlides:[9],requiredNativeChartOwnerSlides:[],fontPolicy:{basis:'reference',families:['Arial'],referencePath:source,referenceSha256:(await import('node:crypto')).createHash('sha256').update(await fs.readFile(source)).digest('hex')},verifyArtifactToolImport:true,receiptPath:path.join(build,'validation-r3.json')});console.log(JSON.stringify(result));


