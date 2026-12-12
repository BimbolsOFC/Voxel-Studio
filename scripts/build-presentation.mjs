import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
const modules=process.env.RUNTIME_NODE_MODULES;
if(!modules)throw Error('Set RUNTIME_NODE_MODULES to the Codex bundled node_modules directory.');
const requireRuntime=createRequire(path.join(modules,'__runtime__.cjs'));
const {Presentation,PresentationFile}=await import(pathToFileURL(requireRuntime.resolve('@oai/artifact-tool')).href);
const skill=process.env.VOXEL_PRESENTATION_SKILL;
if(!skill)throw Error('Set VOXEL_PRESENTATION_SKILL to the installed presentations skill directory.');
const {defineLayoutSlot,fillLayoutSlot,addSlideNumber}=await import(pathToFileURL(path.join(skill,'container_tools/native_layout_slots.mjs')).href);
const {resolvePresentationFont,makeSpeakerNotesParagraphs,finalizePresentation}=await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')).href);
const root=process.cwd(),out=path.join(root,'docs/upgrade-2026-12-10/presentation'),assets=path.join(out,'Presentation-Assets'),build=path.resolve(root,'../../work/upgrade-2026-12-10/presentation-build');
await fs.mkdir(build,{recursive:true});await fs.mkdir(out,{recursive:true});
const p=Presentation.create({slideSize:{width:1280,height:720}}),FONT=resolvePresentationFont();
const C={bg:'#101114',panel:'#20252D',fg:'#E8E9EB',muted:'#A4ADB9',green:'#B1EE8B',purple:'#B89AD8',line:'#38404B'};
const noLine={style:'solid',fill:'none',width:0},fontPolicy={basis:'design',families:[FONT]};
function text(s,name,copy,x,y,w,h,size=20,color=C.fg,bold=false){const shape=s.shapes.add({name,geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:noLine});shape.text=copy;shape.text.style={typeface:FONT,fontSize:`${size}pt`,color,bold,insets:0,verticalAlignment:'top'};return shape;}
function box(s,name,x,y,w,h,fill=C.panel,line='none'){return s.shapes.add({name,geometry:'rect',position:{left:x,top:y,width:w,height:h},fill,line:{style:'solid',fill:line,width:line==='none'?0:1.5}});}
async function image(s,name,x,y,w,h,fit='contain'){const bytes=await fs.readFile(path.join(assets,name));return s.images.add({name,blob:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),contentType:'image/png',fit,position:{left:x,top:y,width:w,height:h},alt:name});}
const master=p.masters.add('Voxel Studio body');
await image(master,'voxel-logo.png',56,658,30,30);
addSlideNumber(master,{position:{left:1184,top:665,width:40,height:24},style:{typeface:FONT,fontSize:'10pt',color:C.muted,alignment:'right',insets:0}});
const layout=p.layouts.add('Voxel Studio content');layout.setParentLayoutId(master.id);
const titleSlot=defineLayoutSlot(layout,{name:'Title',type:'title',index:0,position:{left:56,top:44,width:1168,height:65},style:{typeface:FONT,fontSize:'32pt',bold:true,color:C.fg,insets:0}});
const subSlot=defineLayoutSlot(layout,{name:'Subtitle',type:'subtitle',index:1,position:{left:56,top:116,width:1168,height:54},style:{typeface:FONT,fontSize:'17pt',color:C.muted,insets:0}});
const sourceSlot=defineLayoutSlot(layout,{name:'Source',type:'body',index:2,position:{left:104,top:666,width:1030,height:27},style:{typeface:FONT,fontSize:'9.5pt',color:C.muted,insets:0}});
const notes=[];
function note(s,cues,sources){s.speakerNotes.text=makeSpeakerNotesParagraphs({cues,sources}).map(paragraph=>({...paragraph,runs:paragraph.runs?.map(run=>typeof run==='object'?{...run,run:run.run==='Notes'?'Notas':run.run==='Sources'?'Fontes':run.run}:run)}));notes.push({slide:notes.length+1,title:titles.at(-1),cues,sources});}
const titles=[];
function page(title,subtitle,source='Fonte: Voxel Studio, código e verificação local de 10 de dezembro de 2026'){const s=p.slides.add({layoutId:layout.id});s.background.fill=C.bg;fillLayoutSlot(s,titleSlot,title);fillLayoutSlot(s,subSlot,subtitle);fillLayoutSlot(s,sourceSlot,source);titles.push(title);return s;}
function row(s,n,title,copy,y,x=56,w=1168){text(s,`Step ${n}`,String(n).padStart(2,'0'),x,y,54,42,22,C.purple,true);text(s,`Panel heading ${n}`,title,x+78,y,w-78,42,22,C.fg,true);if(copy)text(s,`Detail ${n}`,copy,x+78,y+43,w-78,60,17,C.muted);}
function node(s,label,x,y,w=230,h=82){const n=box(s,label,x,y,w,h,C.panel,C.line);n.text=label;n.text.style={typeface:FONT,fontSize:'20pt',color:C.fg,alignment:'center',verticalAlignment:'middle',insets:12};return n;}
function connect(s,a,b,from='right',to='left',color=C.green){return s.shapes.connect(a,b,{kind:'elbow',fromSide:from,toSide:to,line:{style:'solid',fill:color,width:2},tail:{type:'triangle',width:'sm',length:'sm'}});}
function icon(s,kind,x,y){const stroke={style:'solid',fill:C.green,width:2};const shape=(g,a,b,w,h)=>s.shapes.add({geometry:g,name:`${kind} icon`,position:{left:x+a,top:y+b,width:w,height:h},fill:'none',line:stroke});if(kind==='camera'){shape('rect',0,8,42,30);shape('ellipse',13,15,16,16);shape('rect',8,2,15,6);}else if(kind==='phone'){shape('roundRect',7,0,27,45);shape('line',17,39,7,0);}else if(kind==='face'){shape('ellipse',0,0,42,42);shape('line',10,15,4,0);shape('line',28,15,4,0);shape('line',13,29,17,0);}else{shape('rect',0,0,43,29);shape('line',21,29,0,11);shape('line',10,41,23,0);}}
// 1. Cover: real renderer avatar, native editable title and author.
{
 const s=p.slides.add();s.background.fill=C.bg;titles.push('Voxel Studio');await image(s,'avatar.png',720,0,560,720,'cover');
 await image(s,'voxel-logo.png',64,62,54,54);text(s,'Title','Voxel\nStudio',64,182,610,190,52,C.fg,true);
 text(s,'Subtitle','Real-time Motion Capture\n& Minecraft VTuber Studio',64,410,590,96,23,C.green);
 text(s,'Developer','Desenvolvido por BimbolsOFC',64,562,600,36,18);const d=text(s,'Date','10 de dezembro de 2026',64,624,600,30,13,C.muted);d.text.italic=true;
 note(s,['Apresentar o projeto como uma aplicação de captura de movimento para avatares Minecraft. A demonstração mostra a versão local em desenvolvimento, ainda sem nova publicação.','O avatar é uma captura real do renderizador, em repouso. Não representa uma sessão de captura com uma pessoa.'],['electron/icon.png, logótipo existente.','Presentation-Assets/avatar.png, captura real do renderizador de produção, perfil descartável, câmara desligada.','PROGRESS.md e CHANGELOG.md, estado do projeto em 2026-12-10.']);
}
// 2. Purpose.
{
 const s=page('Uma aplicação para animar o teu avatar','VTubing e captura de movimento com integração Minecraft');await image(s,'studio.png',56,188,760,450);
 text(s,'Product statement','A tua câmara anima\num avatar Minecraft.',854,211,362,105,25,C.green,true);
 text(s,'Product explanation','A aplicação reúne a pré-visualização 3D, a calibração e as saídas para transmissão.',854,341,362,128,20);
 text(s,'Build status','Versão local em desenvolvimento\nCaptura de ecrã com a câmara desligada',854,527,362,84,15,C.muted);
 note(s,['Percorrer a interface pela ordem de utilização: escolher o avatar, configurar a captura, calibrar e abrir a saída.','Distinguir a aplicação de secretária do renderizador que também serve a saída de navegador. A imagem não mostra uma sessão real de streaming.'],['src/App.tsx, src/components/CaptureWorkspace.tsx e electron/main.cjs.','Presentation-Assets/studio.png, interface real do build de produção, sem captura de vídeo.']);
}
// 3. Problem.
{
 const s=page('O que torna a captura difícil?','Problemas que orientam o desenvolvimento do Voxel Studio');
 const items=[['Equipamento dedicado','Começar pode exigir uma compra adicional.'],['Acesso à câmara','O telemóvel pode ser a única câmara disponível.'],['Posicionamento','Uma câmara abaixo do monitor altera a pose neutra.'],['Integração Minecraft','Modelos e versões do jogo exigem adaptações próprias.'],['Preparar a transmissão','Avatares, cenas e saídas ficam dispersos por várias ferramentas.']];
 items.forEach((v,i)=>{text(s,`Problem number ${i}`,String(i+1).padStart(2,'0'),56,197+i*86,54,42,22,C.purple,true);text(s,`Panel heading ${i}`,v[0],138,197+i*86,365,40,22,C.fg,true);text(s,`Problem detail ${i}`,v[1],548,201+i*86,664,64,19,C.muted);});
 note(s,['Apresentar estes pontos como desafios do projeto, não como resultados de um estudo de mercado.','Dar o exemplo concreto da câmara abaixo do monitor: olhar para o ecrã deve corresponder a uma orientação neutra do avatar.'],['docs/upgrade-2026-12-10/REQUEST.md, secções 1–3 e apresentação, diapositivo 3.']);
}
// 4. Solution.
{
 const s=page('Uma pose calibrada alimenta várias saídas','Processamento local e comunicação autenticada entre os componentes');
 const phone=node(s,'Telemóvel',56,210,220),webcam=node(s,'Webcam',56,398,220),studio=node(s,'Voxel Studio\nPose calibrada',450,300,330,130),avatar=node(s,'Avatar 3D',1004,194,220),mc=node(s,'Minecraft',1004,352,220),obs=node(s,'OBS',1004,510,220);
 connect(s,phone,studio);connect(s,webcam,studio);connect(s,studio,avatar);connect(s,studio,mc);connect(s,studio,obs);
 text(s,'Local processing','O vídeo fica no dispositivo\nque faz a captura.',56,526,300,75,18,C.muted);
 text(s,'Pipeline note','A compensação da câmara acontece uma vez, no computador.',450,470,410,90,20,C.green);
 note(s,['Seguir o fluxo do dispositivo de captura até às saídas. O telemóvel calcula os movimentos localmente e envia dados de pose.','O computador aplica a calibração antes de distribuir a pose. Não repetir a correção no mod ou na saída OBS.'],['src/engine/tracking.ts, src/Phone.tsx, src/App.tsx processed(), src/engine/math.ts calibratePose(), src/engine/relay.ts.','server/index.mjs e server/minecraft.mjs, autenticação e distribuição.']);
}
// 5. Main features.
{
 const s=page('Ferramentas reunidas no estúdio','Funcionalidades existentes na versão local, com melhorias em curso');await image(s,'avatar-library.png',56,203,690,400);
 const features=[['camera','Captura e calibração','Cabeça, rosto e canais corporais.'],['face','Expressões','Regiões de píxeis e ajustes individuais.'],['phone','Captura por telemóvel','Preferências locais e reconexão.'],['monitor','Saída para transmissão','Avatar com fundo transparente.']];
 features.forEach((f,i)=>{icon(s,f[0],795,203+i*106);text(s,`Panel heading ${i}`,f[1],862,202+i*106,362,38,21,C.fg,true);text(s,`Feature ${i}`,f[2],862,242+i*106,362,58,17,C.muted);});
 note(s,['Mostrar a biblioteca real de avatares como exemplo de uma ferramenta já disponível.','A presença de um canal na interface não garante precisão com qualquer iluminação, pose ou modelo. A validação física continua necessária.'],['src/components/Dialogs.tsx, src/components/SettingsPanel.tsx e src/Phone.tsx.','Presentation-Assets/avatar-library.png, biblioteca real com o avatar predefinido.']);
}
// 6. Tracking.
{
 const s=page('Do movimento à orientação do avatar','Deteção local, adaptação ao modelo e recuperação do sinal');
 const steps=[node(s,'Imagem',56,213,220),node(s,'Pontos e\nexpressões',374,213,230),node(s,'Calibração',704,213,230),node(s,'Pose final',1034,213,190)];steps.slice(0,-1).forEach((a,i)=>connect(s,a,steps[i+1]));
 row(s,1,'Rosto e cabeça','Piscar independente, olhar horizontal e vertical, boca e sobrancelhas.',357,56,760);
 row(s,2,'Corpo e mãos','Braços e cotovelos articulados, pulsos e gestos nos canais suportados.',486,56,760);
 text(s,'Recovery heading','Recuperação controlada',882,356,342,58,22,C.green,true);text(s,'Recovery detail','Confiança por articulação e regresso suave quando faltam amostras.',882,432,342,110,20);
 text(s,'Rig limit','Dedos e articulações adicionais dependem do modelo e do mapeamento.',882,566,342,66,15,C.muted);
 note(s,['Explicar que o esqueleto é reconstruído a partir das observações e adaptado às proporções do avatar.','MotionSmoother e ConfidenceLatch continuam ativos. Os novos ganhos por região não substituem o solver de braços nem aplicam outra compensação.','A regressão de recuperação verifica que um coeficiente facial omitido regressa ao neutro mesmo quando outros canais continuam atualizados.'],['src/engine/tracking.worker.ts, retarget.ts, quality.ts, facial.ts e math.ts.','tests/motion.test.ts, quality.test.ts, facial.test.ts e body-sensitivity.test.ts.']);
}
// 7. Smartphone.
{
 const s=page('Olha para o monitor ao calibrar','A orientação neutra medida corrige a montagem baixa do telemóvel');await image(s,'calibration.png',56,184,307,444);await image(s,'camera-compensation.png',384,184,161,444);
 row(s,1,'Ligar o telemóvel','Emparelhar através da ligação HTTPS local.',203,590,634);
 row(s,2,'Centrar a cabeça','Olhar naturalmente para o monitor durante três segundos.',333,590,634);
 row(s,3,'Ajustar enquanto capturas','Usar os desvios manuais e recalibrar sem reiniciar.',463,590,634);
 text(s,'Hardware qualification','Regressões simuladas: 15°, 30° e 45°. Ensaio com telemóvel físico pendente.',590,597,634,42,14,C.muted);
 note(s,['A posição da câmara dá orientação de configuração, não um ângulo fixo de correção. A calibração mede a rotação neutra real.','O modo só de cabeça não exige ombros, ancas ou braços. Preserva o movimento natural para cima, baixo e para os lados.','As imagens são controlos reais. Os testes de ângulo são simulados, não uma validação com uma câmara de telemóvel físico.'],['src/engine/calibration.ts, src/components/Dialogs.tsx, src/engine/math.ts.','tests/compensation.test.ts, casos de 15/30/45 graus e composição cabeça/pescoço.','Presentation-Assets/calibration.png e camera-compensation.png.']);
}
// 8. Minecraft.
{
 const s=page('O companion leva a pose para o Minecraft','Adaptadores Fabric específicos reutilizam o mesmo núcleo');await image(s,'minecraft-manager.png',56,190,700,400);
 row(s,1,'Modelo do jogador','Cabeça e tronco com braços independentes.',202,799,425);
 row(s,2,'Mistura de animações','Pesos configuráveis e proteção de ações do jogo.',341,799,425);
 row(s,3,'Sincronização facial','Canais adicionais em modelos e mapeamentos compatíveis.',480,799,425);
 text(s,'Gameplay qualification','Alterações visuais. Verificação de jogo e modelos autorais ainda pendente.',56,604,700,35,14,C.muted);
 note(s,['O gestor apresenta os destinos e a instalação apropriada para cada versão. A captura não mostra uma instância Minecraft instalada ou ligada.','A mistura mantém animações do jogo, incluindo ações com itens, e regressa às animações normais quando a captura deixa de chegar.','O jogador vanilla não tem todas as articulações faciais e dos dedos. CPM e modelos autorais exigem mapeamentos e testes próprios.'],['minecraft-companion/common e minecraft-companion/fabric-common, VisualAnimation e implementação partilhada.','src/components/MinecraftWorkspace.tsx e electron/minecraft.cjs.','Presentation-Assets/minecraft-manager.png, gestor real sem ligação a um mundo.','docs/upgrade-2026-12-10/COMPATIBILITY.md.']);
}
// 9. Native editable compatibility table.
{
 const s=page('Compatibilidade verificada por versão','Compilar e arrancar não substitui um ensaio completo dentro do jogo');
 const values=[['Verificação','Fabric 26.2','Fabric 26.3'],['JAR e testes Java','Passou, 25 testes','Passou, 25 testes'],['Arranque e ligação','Passou','Passou'],['CPM opcional','Arranque sem Mod Menu','Arranque verificado'],['Jogo a solo','Ensaio pendente','Ensaio pendente'],['Multijogador','Ensaio com 2 jogadores pendente','Ensaio com 2 jogadores pendente']];
 const table=s.tables.add({rows:values.length,columns:3,left:56,top:195,width:1168,height:391,columnWidths:[400,384,384],values});
 for(let r=0;r<values.length;r++)for(let c=0;c<3;c++){const cell=table.getCell(r,c);cell.fill=r===0?'#344337':r%2?C.panel:C.bg;cell.text.style={typeface:FONT,fontSize:'17pt',color:r===0?C.green:C.fg,bold:r===0,insets:14,verticalAlignment:'middle'};}
 table.borders.assign({style:'solid',fill:C.line,width:1});
 text(s,'Compatibility qualification','CPM 26.2 0.6.27c com Mod Menu 20.0.5: erro na integração com o menu. O ensaio sem Mod Menu passou.',56,609,1168,34,14,C.muted);
 note(s,['Definir ligação: os clientes Java reais passaram emparelhamento, pose corrigida, RTT e reconexão após expiração de sessão.','Definir arranque: cada JAR de produção abriu o cliente, inicializou o hook do modelo e apresentou as definições. Não foi ensaiada uma sessão de jogo com captura física.','Em 26.2, o CPM 0.6.27c inicializou a API e carregou o plugin voxel_capture num arranque real. Com Mod Menu 20.0.5, o CPM declarou uma classe ausente e registou um erro de entrypoint. O ensaio independente sem Mod Menu passou. Em 26.3 existe evidência anterior de arranque, não de todos os modelos.','A sincronização multijogador é opcional, vem desligada e exige consentimento e configuração do administrador. O ensaio com dois jogadores continua pendente.'],['docs/upgrade-2026-12-10/COMPATIBILITY.md.','work/upgrade-2026-12-10/fabric-262-cpm-smoke.log e fabric-262-cpm-only-smoke.log.','PROGRESS.md, checkpoint dos adaptadores e transporte.','work/upgrade-2026-12-10/fabric-262-smoke.log e fabric-263-smoke.log.']);
}
// 10. Customization.
{
 const s=page('Personaliza a aparência e as expressões','Skins Minecraft, acessórios e regiões faciais configuráveis');await image(s,'avatar-accessories.png',56,187,350,448);await image(s,'face-regions.png',434,187,280,448);
 text(s,'Panel heading skins','A tua personagem',770,204,454,44,24,C.green,true);text(s,'Skin detail','Skins clássicas e slim, camadas adicionais e acessórios existentes.',770,268,454,96,20);
 text(s,'Panel heading face','Expressões por região',770,410,454,42,24,C.green,true);text(s,'Face detail','Escolhe os píxeis dos olhos, boca e sobrancelhas. Ajusta cada expressão localmente.',770,475,454,128,20);
 note(s,['Demonstrar a seleção de uma skin e a edição de uma região facial. As capturas mostram o avatar e o editor reais.','A importação de modelos GLB compatíveis existe, mas a correspondência dos ossos e canais depende do modelo. Não prometer suporte universal.','As melhorias de transição de expressão e os restantes requisitos do editor mantêm-se no roteiro.'],['src/engine/skin.ts, src/engine/avatar.ts, src/components/FaceRegions.tsx, src/components/Dialogs.tsx.','Presentation-Assets/avatar-accessories.png e face-regions.png.']);
}
// 11. OBS.
{
 const s=page('Uma saída de avatar para a transmissão','Fonte de navegador autenticada e cenários configuráveis');await image(s,'obs-avatar.png',56,183,680,422);await image(s,'obs-setup.png',746,194,478,164);
 text(s,'Output detail','O renderizador da saída recebe a mesma pose calibrada do estúdio.',772,398,452,90,21,C.green,true);
 text(s,'Recording detail','O OBS trata da transmissão e da gravação. Os testes com a aplicação OBS e hardware real continuam pendentes.',772,516,452,111,18,C.muted);
 text(s,'Output caption','Captura real do renderizador de saída, sem vídeo de uma pessoa.',56,613,680,34,13,C.muted);
 note(s,['Explicar a configuração da fonte de navegador sem revelar a URL privada. A imagem mostra a saída real do renderizador, não uma sessão OBS.','Cenas e fundos pertencem ao estúdio. A saída isolada do Minecraft tem limites de resolução e frequência próprios, documentados no projeto.','Controlo avançado OBS e Virtual Stream Deck fazem parte do trabalho restante. Não os apresentar como terminados.'],['src/Overlay.tsx, src/engine/relay.ts e src/components/Dialogs.tsx ObsDialog.','Presentation-Assets/obs-avatar.png e obs-setup.png, sem URLs nem credenciais.','VERIFICATION.md, testes de hardware pendentes.']);
}
// 12. Architecture diagram.
{
 const s=page('Como os componentes comunicam','Um núcleo de captura e dois adaptadores de jogo independentes');
 const phone=node(s,'Câmara / Telemóvel',56,216,273,88),motion=node(s,'Captura local\nMediaPipe',445,216,300,88),studio=node(s,'Voxel Studio\nCalibração e animação',445,432,300,108),avatar=node(s,'Avatar 3D',935,190,289,76),obs=node(s,'OBS / janela de saída',935,351,289,76),fabric=node(s,'Companion Fabric\n26.2 ou 26.3',935,512,289,94);
 connect(s,phone,motion);connect(s,motion,studio,'bottom','top');connect(s,studio,avatar);connect(s,studio,obs);connect(s,studio,fabric);
 text(s,'Network scope','Só dados de movimento\nHTTPS / WebSocket autenticado',56,385,306,96,19,C.muted);
 text(s,'Core scope','Núcleo Java partilhado\nHooks específicos por versão',56,533,306,80,19,C.purple);
 note(s,['Distinguir processamento local da câmara e comunicação entre dispositivos. O sistema transmite pose, não gravações de vídeo ou de microfone.','Os adaptadores de jogo partilham o protocolo e a lógica independente das APIs do Minecraft, mantendo os hooks específicos de cada versão.','O diagrama contém formas e ligações nativas editáveis para permitir alterações depois da importação em PowerPoint ou Canva.'],['src/engine/tracking.ts, tracking.worker.ts, relay.ts e math.ts.','server/index.mjs e server/minecraft.mjs.','minecraft-companion/common, fabric-common, 26.2 e 26.3.']);
}
// 13. Technology and performance.
{
 const s=page('Tecnologia e desempenho','Processamento local com inferência e filas limitadas');
 text(s,'Panel heading technologies','Tecnologias',56,202,610,44,25,C.fg,true);
 text(s,'Technologies','Electron, React e TypeScript\nThree.js e MediaPipe\nJava, Fabric e WebSocket',56,282,610,166,22,C.muted);
 text(s,'Performance strategy','Resolução adaptativa e FPS configurável.\nUma inferência de cada vez, com filas limitadas.',56,506,610,110,20,C.green);
 text(s,'Test count','93',814,201,410,100,64,C.green,true);text(s,'Test count label','testes da aplicação passaram',814,309,410,48,20);
 text(s,'Other evidence','25 testes Java por versão Fabric\nCompensação simulada a 15°, 30° e 45°',814,395,410,95,19,C.muted);
 text(s,'Benchmark qualification','Falta medir Minecraft + OBS + captura\nno hardware alvo.',814,551,410,66,18,C.purple);
 note(s,['Os números são contagens de testes, não FPS de produção nem benchmarks de hardware. A suíte da aplicação passou 93 testes nesta continuação.','O objetivo de hardware do pedido é um i5-9400 com RTX 3060 Ti e 32 GB de RAM. Não há medições verificadas desta configuração a apresentar.','A resolução adaptativa, o agendamento de frames e a pressão limitada na inferência continuam preservados.'],['package.json e src/engine/tracking.ts.','tests/*.test.ts, execução de 93 testes em 2026-12-10.','PROGRESS.md, 25 testes Java independentes por versão moderna.']);
}
// 14. Roadmap, native editable rows.
{
 const s=page('O desenvolvimento continua por etapas','Prioridades da versão local em desenvolvimento');
 const rows=[['Implementado','Adaptadores Fabric, emparelhamento, calibração e controlos de sensibilidade.',C.green],['Em desenvolvimento','Melhorias de rastreio, editores e consistência das integrações.',C.purple],['Planeado','Virtual Stream Deck, controlo OBS avançado e ferramentas adicionais de gravação.',C.fg],['Próxima validação','Modelos CPM, jogo real nas duas versões, telemóvel e OBS no hardware alvo.',C.fg]];
 rows.forEach((r,i)=>{const y=205+i*106;box(s,`Roadmap marker ${i}`,56,y+8,12,12,r[2]);text(s,`Panel heading ${i}`,r[0],95,y,320,40,23,r[2],true);text(s,`Roadmap detail ${i}`,r[1],472,y,740,84,20,C.muted);});
 note(s,['Usar PROGRESS.md como fonte de verdade. A existência de código não significa que a melhoria solicitada esteja concluída ou validada em hardware.','Versões Minecraft futuras serão avaliadas com adaptadores e testes próprios. Não anunciar versões ou datas sem evidência.','Publicar um novo instalador e manifesto de atualização exige concluir a verificação e autorização explícita.'],['PROGRESS.md, checklist integral e próximo passo.','docs/upgrade-2026-12-10/REQUEST.md e AGENTS.md.']);
}
// 15. Closing, real avatar plus verified project URL.
{
 const s=page('Voxel Studio','Captura de movimento acessível com identidade Minecraft','Desenvolvido por BimbolsOFC');await image(s,'scene-settings.png',55,187,164,447);await image(s,'avatar.png',267,187,340,447);
 text(s,'Vision','Anima a tua personagem.\nPrepara a tua transmissão.',672,225,552,154,29,C.green,true);
 text(s,'Developer','BimbolsOFC',672,443,552,44,25,C.fg,true);text(s,'Project link','github.com/BimbolsOFC/Voxel-Studio',672,521,552,38,17,C.muted);
 text(s,'Build qualification','Projeto em desenvolvimento. Esta atualização permanece local.',672,591,552,43,15,C.purple);
 note(s,['Terminar com a visão do projeto e convidar a acompanhar o repositório indicado pelo utilizador.','A apresentação descreve o estado local desta continuação. Não anunciar uma nova versão pública ou funcionalidades ainda pendentes como já entregues.'],['AGENTS.md, repositório de distribuição https://github.com/BimbolsOFC/Voxel-Studio.','Presentation-Assets/scene-settings.png e avatar.png, capturas reais da aplicação.','PROGRESS.md.']);
}
if(p.slides.items.length!==15)throw Error('Expected exactly 15 slides.');
await fs.writeFile(path.join(out,'Presentation-Notes.md'),'# Voxel Studio — notas do apresentador\n\nEstado local em 10 de dezembro de 2026. Não foi publicada uma nova versão.\n\n'+notes.map(n=>`## ${n.slide}. ${n.title}\n\n${n.cues.map(c=>'- '+c).join('\n')}\n\nFontes:\n\n${n.sources.map(c=>'- '+c).join('\n')}\n`).join('\n'));
await fs.writeFile(path.join(build,'deck.json'),JSON.stringify(p.toProto()));
const candidate=path.join(build,'candidate.pptx');await(await PresentationFile.exportPptx(p)).save(candidate);
for(let i=0;i<15;i++){const png=await p.export({slide:p.slides.items[i],format:'png',scale:1});await fs.writeFile(path.join(build,`slide-${String(i+1).padStart(2,'0')}.png`),new Uint8Array(await png.arrayBuffer()));console.log('RENDERED',i+1);}
// Bundled PDFKit's browser alpha decoder needs a DOM Worker in this runtime.
// Export the same inspected renders through ReportLab instead of modifying dependencies.
const pdfExport=spawnSync(process.env.RUNTIME_PYTHON,[path.join(root,'scripts/export-presentation-pdf.py'),build,path.join(out,'VoxelStudio-Presentation.pdf')],{encoding:'utf8'});if(pdfExport.status!==0)throw Error(pdfExport.stderr||pdfExport.stdout);console.log(pdfExport.stdout.trim());
const result=await finalizePresentation({workspaceDir:path.resolve(root,'../..'),candidatePath:candidate,finalPath:path.join(out,process.env.VOXEL_PPTX_NAME||'VoxelStudio-Presentation.pptx'),pythonExecutable:process.env.RUNTIME_PYTHON,integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),layoutArgs:['--expected-slide-size-emu','12192000,6858000','--validate-bullet-geometry','--require-native-table-slide','9'],explicitTotalSlideCount:15,requiredNativeTableOwnerSlides:[9],requiredNativeChartOwnerSlides:[],fontPolicy,verifyArtifactToolImport:true,receiptPath:path.join(build,process.env.VOXEL_PPTX_NAME?'validation-r2.json':'validation.json')});
console.log('FINALIZED',JSON.stringify(result));
