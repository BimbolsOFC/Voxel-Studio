// Edit the delivered deck in place structurally; finalize to a new revision first.
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const requireRuntime=createRequire(path.join(process.env.RUNTIME_NODE_MODULES,'__runtime__.cjs'));
const {FileBlob,PresentationFile}=await import(pathToFileURL(requireRuntime.resolve('@oai/artifact-tool')).href);
const root=process.cwd(),out=path.join(root,'docs/upgrade-2026-12-10/presentation');
const build=path.resolve(root,'../../work/upgrade-2026-12-12/presentation-build');
await fs.mkdir(build,{recursive:true});
const finalDir=path.join(build,process.env.VOXEL_PRESENTATION_REVISION||'final');
await fs.mkdir(finalDir,{recursive:true});
const source=path.join(out,'VoxelStudio-Presentation.pptx');
const p=await PresentationFile.importPptx(await FileBlob.load(source));
const inspection=await p.inspect({select:'$.slides[*]',include:['id','index','elements.id','elements.kind','elements.name','elements.text','elements.position','notes.text']});
await fs.writeFile(path.join(build,'before.json'),JSON.stringify(inspection.records,null,2));
console.log(JSON.stringify(inspection.records.map(s=>({index:s.index,elements:s.elements.map(e=>({id:e.id,name:e.name,kind:e.kind,text:e.text})).filter(e=>e.text)}))));
if(process.argv.includes('--inspect'))process.exit(0);
const skill=process.env.VOXEL_PRESENTATION_SKILL;
const {makeSpeakerNotesParagraphs,finalizePresentation}=await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')).href);
const changed=new Set();
function replace(index,name,oldText,newText){
 const matches=inspection.records[index].elements.filter(e=>e.name===name&&e.text===oldText);
 if(matches.length!==1)throw Error(`Expected one ${name} on slide ${index+1}`);
 p.resolve(matches[0].id).text.replace(oldText,newText);changed.add(index);
}
replace(0,'Date','10 de dezembro de 2026','12 de dezembro de 2026');
for(let i=1;i<15;i++){
 const e=inspection.records[i].elements.find(e=>e.name==='Source');
 if(e?.text.includes('10 de dezembro'))replace(i,'Source',e.text,e.text.replace('10 de dezembro','12 de dezembro'));
}
replace(4,'Feature 1','Regiões de píxeis e ajustes individuais.','Reconhecimento automático e edição por píxel.');
replace(4,'Feature 2','Preferências locais e reconexão.','Captura e Stream Deck autenticado.');
replace(12,'Test count','93','108');
replace(12,'Other evidence','25 testes Java por versão Fabric\nCompensação simulada a 15°, 30° e 45°','25 testes Java por versão Fabric\nÂngulos simulados: 15°, 30° e 45°');
replace(12,'Benchmark qualification','Falta medir Minecraft + OBS + captura\nno hardware alvo.','Minecraft, OBS e captura:\nmedições físicas pendentes.');
replace(13,'Roadmap detail 0','Adaptadores Fabric, emparelhamento, calibração e controlos de sensibilidade.','Fabric 26.2/26.3, calibração, expressões automáticas e Stream Deck no telemóvel.');
replace(13,'Roadmap detail 2','Virtual Stream Deck, controlo OBS avançado e ferramentas adicionais de gravação.','Controlo OBS avançado, troca de cenas guardadas e ferramentas de gravação.');
replace(8,'Compatibility qualification','CPM 26.2 0.6.27c com Mod Menu 20.0.5: erro na integração com o menu. O ensaio sem Mod Menu passou.','26.2: CPM sem Mod Menu. Sodium 0.9.4 com Iris 1.11.4 é incompatível. Shader packs por ensaiar.');
const tables=inspection.records[8].elements.filter(e=>e.kind==='table');
if(tables.length!==1)throw Error('Missing native compatibility table');
const table=p.resolve(tables[0].id);
table.cells.set(4,0,'Sodium + Iris, arranque');
table.cells.set(4,1,'0.9.2 + 1.11.4, passou');
table.cells.set(4,2,'0.9.3 + 1.12.3, passou');
const notes=inspection.records.map((s,index)=>{
 const parts=s.notes.text.split('\n\n\nFontes\n');
 if(parts.length!==2)throw Error(`Unexpected notes format on ${index+1}`);
 return {index,cues:parts[0].replace(/^Notas\n/,'').split('\n'),sources:parts[1].split('\n')};
});
notes[0].sources=notes[0].sources.map(s=>s.replace('2026-12-10.','2026-12-12.'));
notes[4].cues.push('O Stream Deck do telemóvel emparelhado envia comandos confirmados para expressões, animações, enquadramento, fundos, silêncio e recentragem. Os botões são editáveis. Não há fila de comandos durante a reconexão. O controlo direto do OBS e a troca de cenas guardadas continuam pendentes.');
notes[4].sources.push('src/components/PhoneDeck.tsx, shared/deck.mjs e tests/deck-browser.js, nove grupos de verificação com transporte autenticado real e sem câmara física.');
notes[8].cues[2]='O arranque conjunto de 26.2 passou com CPM 0.6.27c, Sodium 0.9.2 e Iris 1.11.4, sem Mod Menu. Em 26.3 passou com CPM 0.6.27f, Mod Menu 21.0.2, Sodium 0.9.3 e Iris 1.12.3. Os dois clientes renderizaram frames e as definições Voxel. Nenhum ensaio carregou um shader pack ou um modelo autoral.';
notes[8].cues.push('O Loader rejeita Sodium 0.9.4 com Iris 1.11.4 em 26.2 antes de inicializar o companion. CPM 0.6.27c com Mod Menu 20.0.5 continua a ter uma classe de menu ausente. Jogo a solo, captura física e multijogador ainda exigem ensaio.');
notes[8].sources.push('work/upgrade-2026-12-10/fabric-262-render-mods-compatible.log e fabric-263-render-mods.log, execuções reais com VOXEL_SMOKE_PASS e BUILD SUCCESSFUL.');
notes[9].cues[2]='O reconhecimento automático usa amostras novas e histerese. As expressões manuais e as reações Minecraft têm prioridade imediata. A boca mantém a abertura ao falar e sorrir. Os testes de píxeis verificam os modos aberto, fechado e sorriso nas regiões configuradas.';
notes[9].sources.push('src/engine/facial.ts e face.ts, tests/expressions.test.ts e tests/expression-render-browser.js.');
notes[10].cues[2]='O Stream Deck emparelhado já controla funções do estúdio e preferências da câmara Minecraft. Controlo direto da aplicação OBS e troca de cenas guardadas continuam pendentes. A janela nativa isolada passou o teste de arranque do candidato, sem abrir câmara ou microfone.';
notes[10].sources.push('work/upgrade-2026-12-12/native-candidate-result.json e deck-browser.log.');
notes[12].cues[0]='A suíte da aplicação passou 108 testes. Outros 51 testes Node cobrem transporte, instalador e segurança. São contagens de testes, sem medições de FPS ou precisão física.';
notes[12].sources[1]='work/upgrade-2026-12-10/deck-stage-tests.log, candidate-node-tests.log, deck-typescript.log e deck-stage-build.log.';
notes[13].cues.push('Existe um instalador candidato local, sem assinatura. O executável empacotado passou arranque, migração de um perfil descartável e isolamento da saída. A instalação e atualização NSIS num sistema real continuam por ensaiar. A atualização completa ainda tem requisitos pendentes.');
for(const n of notes){
 const slide=p.resolve(inspection.records[n.index].id);
 slide.speakerNotes.text=makeSpeakerNotesParagraphs({cues:n.cues,sources:n.sources}).map(paragraph=>({...paragraph,runs:paragraph.runs?.map(run=>typeof run==='object'?{...run,run:run.run==='Notes'?'Notas':run.run==='Sources'?'Fontes':run.run}:run)}));
}
await fs.writeFile(path.join(build,'Presentation-Notes.md'),'# Voxel Studio — notas do apresentador\n\nEstado local em 12 de dezembro de 2026. Não foi publicada uma nova versão.\n\n'+notes.map(n=>`## ${n.index+1}. ${inspection.records[n.index].elements.find(e=>e.name==='Title')?.text.replaceAll('\n',' ')}\n\n${n.cues.map(c=>'- '+c).join('\n')}\n\nFontes:\n\n${n.sources.map(c=>'- '+c).join('\n')}\n`).join('\n'));
const candidate=path.join(build,'candidate.pptx');
await(await PresentationFile.exportPptx(p)).save(candidate);
for(let i=0;i<15;i++){
 const png=await p.export({slide:p.slides.items[i],format:'png',scale:1});
 await fs.writeFile(path.join(build,`slide-${String(i+1).padStart(2,'0')}.png`),new Uint8Array(await png.arrayBuffer()));
 console.log('RENDERED',i+1);
}
const result=await finalizePresentation({workspaceDir:path.resolve(root,'../..'),candidatePath:candidate,finalPath:path.join(finalDir,'VoxelStudio-Presentation.pptx'),sourcePresentationPath:source,pythonExecutable:process.env.RUNTIME_PYTHON,integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--cover-role','preserve','--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry','--require-native-table-slide','9'],explicitTotalSlideCount:15,requiredNativeTableOwnerSlides:[9],requiredNativeChartOwnerSlides:[],fontPolicy:{basis:'reference',families:['Arial'],referencePath:source,referenceSha256:(await import('node:crypto')).createHash('sha256').update(await fs.readFile(source)).digest('hex')},verifyArtifactToolImport:true,receiptPath:path.join(build,'validation-'+(process.env.VOXEL_PRESENTATION_REVISION||'final')+'.json')});
console.log('FINALIZED',JSON.stringify(result));
