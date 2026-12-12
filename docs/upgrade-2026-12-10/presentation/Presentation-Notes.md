# Voxel Studio — notas do apresentador

Estado local em 12 de dezembro de 2026. Não foi publicada uma nova versão.

## 1. Voxel Studio

- Apresentar o projeto como uma aplicação de captura de movimento para avatares Minecraft. A demonstração mostra a versão local em desenvolvimento, ainda sem nova publicação.
- O avatar é uma captura real do renderizador, em repouso. Não representa uma sessão de captura com uma pessoa.

Fontes:

- electron/icon.png, logótipo existente.
- Presentation-Assets/avatar.png, captura real do renderizador de produção, perfil descartável, câmara desligada.
- PROGRESS.md e CHANGELOG.md, estado do projeto em 2026-12-12.

## 2. Uma aplicação para animar o teu avatar

- Percorrer a interface pela ordem de utilização: escolher o avatar, configurar a captura, calibrar e abrir a saída.
- Distinguir a aplicação de secretária do renderizador que também serve a saída de navegador. A imagem não mostra uma sessão real de streaming.

Fontes:

- src/App.tsx, src/components/CaptureWorkspace.tsx e electron/main.cjs.
- Presentation-Assets/studio.png, interface real do build de produção, sem captura de vídeo.

## 3. O que torna a captura difícil?

- Apresentar estes pontos como desafios do projeto, não como resultados de um estudo de mercado.
- Dar o exemplo concreto da câmara abaixo do monitor: olhar para o ecrã deve corresponder a uma orientação neutra do avatar.

Fontes:

- docs/upgrade-2026-12-10/REQUEST.md, secções 1–3 e apresentação, diapositivo 3.

## 4. Uma pose calibrada alimenta várias saídas

- Seguir o fluxo do dispositivo de captura até às saídas. O telemóvel calcula os movimentos localmente e envia dados de pose.
- O computador aplica a calibração antes de distribuir a pose. Não repetir a correção no mod ou na saída OBS.
- Este diagrama representa a pose calibrada dos modos VTuber/Minecraft. Username é independente: acompanha a posição facial na imagem e não requer avatar, compensação de quaternion ou processo Minecraft.

Fontes:

- src/engine/tracking.ts, src/Phone.tsx, src/App.tsx processed(), src/engine/math.ts calibratePose(), src/engine/relay.ts.
- server/index.mjs e server/minecraft.mjs, autenticação e distribuição.

## 5. Ferramentas reunidas no estúdio

- Mostrar a biblioteca real de avatares como exemplo de uma ferramenta já disponível.
- A presença de um canal na interface não garante precisão com qualquer iluminação, pose ou modelo. A validação física continua necessária.
- O Stream Deck do telemóvel emparelhado envia comandos confirmados para expressões, animações, enquadramento, fundos, silêncio e recentragem. Os botões são editáveis. Não há fila de comandos durante a reconexão. O telemóvel também alterna entre cenas guardadas. O controlo OBS opcional está implementado. Foi ensaiado através de protocolo e IPC reais contra um simulador local, sem gravar ou transmitir.
- A seleção apresenta VTuber Mode, Username Mode e Minecraft Mode. VTuber/Minecraft reutilizam as ferramentas existentes. Username desmonta a captura do avatar e usa apenas o detetor facial local. Não abre a câmara automaticamente. Preferências do nametag são independentes das skins, modelos e calibração.
- O nametag usa glifos originais de píxeis, texto branco, placa preta translúcida, altura/tamanho/opacidade, suavização temporal, espelho e escala pelo tamanho aparente da cabeça. Não estima uma distância em metros. Desaparece com observações ausentes/antigas e reaparece suavemente.

Fontes:

- src/components/Dialogs.tsx, src/components/SettingsPanel.tsx e src/Phone.tsx.
- Presentation-Assets/avatar-library.png, biblioteca real com o avatar predefinido.
- src/components/PhoneDeck.tsx, shared/deck.mjs e tests/deck-browser.js, nove grupos de verificação com transporte autenticado real e sem câmara física.
- src/engine/scenes.ts, useScenes.ts e tests/scenes-browser.js, seis grupos de verificação com armazenamento real de ficheiros e transporte autenticado.
- src/StudioModes.tsx, UsernameMode.tsx, engine/nametag.ts e pixel-font.ts; tests/nametag.test.ts e tests/username-browser.js.
- Presentation-Assets/three-modes-avatar-nametag.png e username-mode-camera-off.png: capturas reais sem câmara, sem pessoa dos vídeos de referência nem credenciais.

## 6. Do movimento à orientação do avatar

- Explicar que o esqueleto é reconstruído a partir das observações e adaptado às proporções do avatar.
- MotionSmoother e ConfidenceLatch continuam ativos. Os novos ganhos por região não substituem o solver de braços nem aplicam outra compensação.
- A regressão de recuperação verifica que um coeficiente facial omitido regressa ao neutro mesmo quando outros canais continuam atualizados.
- A validação Java já aceita pose só facial e ignora a categoria _neutral do MediaPipe. Dez valores estimados de flexão dos dedos podem alimentar camadas CPM autorais. A escala da imagem é corrigida; modelos CPM físicos e ossos de dedos GLB não foram validados nem são suporte universal.

Fontes:

- src/engine/tracking.worker.ts, retarget.ts, quality.ts, facial.ts e math.ts.
- tests/motion.test.ts, quality.test.ts, facial.test.ts e body-sensitivity.test.ts.
- src/engine/fingers.ts, tests/motion.test.ts e work/final-pass-20261212/cpm-mapping-browser.log.

## 7. Olha para o monitor ao calibrar

- A posição da câmara dá orientação de configuração, não um ângulo fixo de correção. A calibração mede a rotação neutra real.
- O modo só de cabeça não exige ombros, ancas ou braços. Preserva o movimento natural para cima, baixo e para os lados.
- As imagens são controlos reais. Os testes de ângulo são simulados, não uma validação com uma câmara de telemóvel físico.
- A calibração corporal sentada/em pé e o neutro facial também recolhem três segundos de amostras novas. A captura facial independente não exige esqueleto. Quatro grupos de testes de interface usam poses simuladas; não constituem validação física.

Fontes:

- src/engine/calibration.ts, src/components/Dialogs.tsx, src/engine/math.ts.
- tests/compensation.test.ts, casos de 15/30/45 graus e composição cabeça/pescoço.
- Presentation-Assets/calibration.png e camera-compensation.png.
- src/components/CalibrationDialog.tsx, src/engine/calibration.ts e work/final-pass-20261212/calibration-browser.log.

## 8. O companion leva a pose para o Minecraft

- O gestor apresenta os destinos e a instalação apropriada para cada versão. A captura não mostra uma instância Minecraft instalada ou ligada.
- A mistura mantém animações do jogo, incluindo ações com itens, e regressa às animações normais quando a captura deixa de chegar.
- O jogador vanilla não tem todas as articulações faciais e dos dedos. CPM e modelos autorais exigem mapeamentos e testes próprios.

Fontes:

- minecraft-companion/common e minecraft-companion/fabric-common, VisualAnimation e implementação partilhada.
- src/components/MinecraftWorkspace.tsx e electron/minecraft.cjs.
- Presentation-Assets/minecraft-manager.png, gestor real sem ligação a um mundo.
- docs/upgrade-2026-12-10/COMPATIBILITY.md.

## 9. Compatibilidade verificada por versão

- Definir ligação: os clientes Java reais passaram emparelhamento, pose corrigida, RTT e reconexão após expiração de sessão.
- Definir arranque: cada JAR de produção abriu o cliente, inicializou o hook do modelo e apresentou as definições. Não foi ensaiada uma sessão de jogo com captura física.
- O arranque conjunto de 26.2 passou com CPM 0.6.27c, Sodium 0.9.2 e Iris 1.11.4, sem Mod Menu. Em 26.3 passou com CPM 0.6.27f, Mod Menu 21.0.2, Sodium 0.9.3 e Iris 1.12.3. Os dois clientes renderizaram frames e as definições Voxel. Nenhum ensaio carregou um shader pack ou um modelo autoral.
- A sincronização multijogador é opcional, vem desligada e exige consentimento e configuração do administrador. O ensaio com dois jogadores continua pendente.
- O Loader rejeita Sodium 0.9.4 com Iris 1.11.4 em 26.2 antes de inicializar o companion. CPM 0.6.27c com Mod Menu 20.0.5 continua a ter uma classe de menu ausente. Jogo a solo, captura física e multijogador ainda exigem ensaio.

Fontes:

- docs/upgrade-2026-12-10/COMPATIBILITY.md.
- work/upgrade-2026-12-10/fabric-262-cpm-smoke.log e fabric-262-cpm-only-smoke.log.
- PROGRESS.md, checkpoint dos adaptadores e transporte.
- work/upgrade-2026-12-10/fabric-262-smoke.log e fabric-263-smoke.log.
- work/upgrade-2026-12-10/fabric-262-render-mods-compatible.log e fabric-263-render-mods.log, execuções reais com VOXEL_SMOKE_PASS e BUILD SUCCESSFUL.

## 10. Personaliza a aparência e as expressões

- Demonstrar a seleção de uma skin e a edição de uma região facial. As capturas mostram o avatar e o editor reais.
- A importação de modelos GLB compatíveis existe, mas a correspondência dos ossos e canais depende do modelo. Não prometer suporte universal.
- O reconhecimento automático usa amostras novas e histerese. As expressões manuais e as reações Minecraft têm prioridade imediata. A boca mantém a abertura ao falar e sorrir. Os testes de píxeis verificam os modos aberto, fechado e sorriso nas regiões configuradas.
- A biblioteca mantém favoritos, pesquisa, filtros e duplicação com transações de metadados e ficheiros. Os atalhos alternam pelo identificador do preset, incluindo nomes iguais. A biblioteca completa não está incluída na exportação do perfil ativo.
- O nametag opcional do avatar é um sprite 3D voltado para a câmara, com atenuação de perspetiva. Segue a cabeça do rig Minecraft integrado e reutiliza o nome do avatar. Pode ajustar altura/tamanho/opacidade. Ancoragem universal em GLB não é prometida.

Fontes:

- src/engine/skin.ts, src/engine/avatar.ts, src/components/FaceRegions.tsx, src/components/Dialogs.tsx.
- Presentation-Assets/avatar-accessories.png e face-regions.png.
- src/engine/facial.ts e face.ts, tests/expressions.test.ts e tests/expression-render-browser.js.
- src/engine/avatars.ts, src/components/AvatarLibrary.tsx e work/final-pass-20261212/avatars-browser.log.
- src/engine/avatar-nametag.ts e scene.ts; verificação real de píxeis WebGL em work/inspiration-20261212/username-browser-current.log.

## 11. Uma saída de avatar para a transmissão

- Explicar a configuração da fonte de navegador sem revelar a URL privada. A imagem mostra a saída real do renderizador, não uma sessão OBS.
- Cenas e fundos pertencem ao estúdio. A saída isolada do Minecraft tem limites de resolução e frequência próprios, documentados no projeto.
- O Stream Deck emparelhado já controla funções do estúdio e preferências da câmara Minecraft. As cenas guardadas já podem ser selecionadas por atalhos ou pelo telemóvel. Controlo direto OBS opcional: cenas, gravação e transmissão, sem início automático. A palavra-passe fica no processo nativo, com armazenamento Windows cifrado opcional. O Stream Deck aprovado pode enviar estes comandos. A janela nativa isolada passou o teste de arranque do candidato, sem abrir câmara ou microfone.
- Seis grupos de ensaio na aplicação Electron verificam o protocolo contra um simulador local, incluindo cifragem Windows real. Não foi aberta uma sessão de gravação ou transmissão num OBS real. Não confundir o simulador com uma validação da aplicação OBS.
- Uma regressão com respostas atrasadas garante que um evento OBS recente não é substituído por uma consulta de estado anterior. O teste falha contra o módulo arquivado antes da correção e passa com gerações por campo.
- Em Username, a composição limpa contém o vídeo local e o nametag. Pode ser capturada pela função Window Capture do OBS; Esc repõe a interface. O Browser Source separado é transparente e contém só o nametag, para alinhar com uma câmara já configurada no OBS, com a mesma proporção e espelho. Nenhum frame da câmara é enviado pelo relay. A autenticação, os limites e a expiração de posição são obrigatórios.

Fontes:

- src/Overlay.tsx, src/engine/relay.ts e src/components/Dialogs.tsx ObsDialog.
- Presentation-Assets/obs-avatar.png e obs-setup.png, sem URLs nem credenciais.
- VERIFICATION.md, testes de hardware pendentes.
- work/upgrade-2026-12-12/native-candidate-result.json e deck-browser.log.
- electron/obs.cjs, src/components/ObsControl.tsx e work/final-pass-20261212/obs-native-result.json.
- shared/nametag.mjs, server/index.mjs, NametagOutput.tsx e tests/nametag-relay.test.mjs.

## 12. Como os componentes comunicam

- Distinguir processamento local da câmara e comunicação entre dispositivos. O sistema transmite pose, não gravações de vídeo ou de microfone.
- Os adaptadores de jogo partilham o protocolo e a lógica independente das APIs do Minecraft, mantendo os hooks específicos de cada versão.
- O diagrama contém formas e ligações nativas editáveis para permitir alterações depois da importação em PowerPoint ou Canva.
- O diagrama representa o percurso da captura. O telemóvel emparelhado também envia comandos aprovados ao estúdio através do relay, sem os passar pelo detetor MediaPipe. Os ficheiros escolhidos para a cena são partilhados com as saídas autenticadas, não com o telemóvel de controlo.

Fontes:

- src/engine/tracking.ts, tracking.worker.ts, relay.ts e math.ts.
- server/index.mjs e server/minecraft.mjs.
- minecraft-companion/common, fabric-common, 26.2 e 26.3.

## 13. Tecnologia e desempenho

- A suíte final da aplicação passou 146 testes. Outros 63 testes Node cobrem transporte, instalador, OBS e segurança. Ambos os companions modernos passaram 29 testes Java; o legado mantém 15. São contagens, sem medições de FPS ou precisão física.
- O objetivo de hardware do pedido é um i5-9400 com RTX 3060 Ti e 32 GB de RAM. Não há medições verificadas desta configuração a apresentar.
- A resolução adaptativa, o agendamento de frames e a pressão limitada na inferência continuam preservados.
- O centro de diagnósticos apresenta CPU/RAM reais da aplicação, memória do sistema e os dados de captura disponíveis. A utilização da GPU aparece como indisponível. O relatório exportado omite nomes, caminhos, URLs, credenciais e dados de captura.
- Sete grupos de interface usam inferência MediaPipe/WASM de produção sobre um vídeo de referência pré-gravado. Não injetam poses no código de produção. Verificam a deteção real, perda/recuperação, saída transparente, libertação de tracks e modos. Isto não é um ensaio com câmara física nem com a aplicação OBS real.

Fontes:

- package.json e src/engine/tracking.ts.
- work/upgrade-2026-12-10/deck-stage-tests.log, candidate-node-tests.log, deck-typescript.log e deck-stage-build.log.
- PROGRESS.md, 29 testes Java independentes por versão moderna.
- work/upgrade-2026-12-12/scene-tests.log, scene-build.log, scene-node-tests.log e scenes-browser.log.
- work/final-pass-20261212/final-app-tests.log, final-node-tests-native.log, final-typescript.log, final-build.log e relatórios JUnit dos três companions.
- work/inspiration-20261212/username-app-tests.log, final-node-tests.log, final-typescript.log, final-build.log e username-browser-current.log.

## 14. O desenvolvimento continua por etapas

- Usar PROGRESS.md como fonte de verdade. A existência de código não significa que a melhoria solicitada esteja concluída ou validada em hardware.
- Versões Minecraft futuras serão avaliadas com adaptadores e testes próprios. Não anunciar versões ou datas sem evidência.
- Publicar um novo instalador e manifesto de atualização exige concluir a verificação e autorização explícita.
- Existe um instalador candidato local, sem assinatura. O executável empacotado passou arranque, migração de um perfil descartável e isolamento da saída. A instalação e atualização NSIS num sistema real continuam por ensaiar. A atualização completa ainda tem requisitos pendentes.
- Os presets de cena guardam iluminação, objetos, enquadramento e o ficheiro de fundo local. Desfazer/refazer mantém um histórico limitado à sessão. Os atalhos são configuráveis. A biblioteca tem até 12 presets e 60 MB de fundos. Exportar o perfil ativo inclui só a cena atual, não toda a biblioteca. Sobreposições de texto/imagem e hierarquia de objetos já estão implementadas, com ensaios reais do renderizador e de armazenamento. Permanecem requisitos de expressões personalizadas, diagnósticos e ferramentas de gravação.
- Os candidatos anteriores são preservados. Esta revisão descreve a funcionalidade implementada, não uma versão final aprovada. Telemóvel físico, OBS real, shader packs, jogo multijogador, atualização instalada e importação na interface Canva/PowerPoint continuam por verificar.
- O arranque com --voxel-safe-mode não importa o estúdio normal, nem os modelos guardados. Desativa integrações opcionais e preserva preferências, calibração e ficheiros. Quatro grupos de ensaio nativo verificam o arranque com um modelo inválido de teste e a exportação real do relatório.
- Os requisitos dos vídeos são uma parte obrigatória de PROGRESS.md. A avaliação multipessoa é opcional e fica diferida: o detetor atual fornece uma face sem identidade estável. Não existe um controlo multipessoa fictício. Permanecem os requisitos originais de presets de expressões, modelos GLB, gravação e os ensaios físicos.

Fontes:

- PROGRESS.md, checklist integral e próximo passo.
- docs/upgrade-2026-12-10/REQUEST.md e AGENTS.md.
- work/final-pass-20261212/diagnostics-native-result.json, electron/diagnostics.cjs e src/SafeMode.tsx.
- PROGRESS.md, secção Inspiration-video requirements; docs/inspiration-2026-12-12/README.md.

## 15. Voxel Studio

- Terminar com a visão do projeto e convidar a acompanhar o repositório indicado pelo utilizador.
- A apresentação descreve o estado local desta continuação. Não anunciar uma nova versão pública ou funcionalidades ainda pendentes como já entregues.

Fontes:

- AGENTS.md, repositório de distribuição https://github.com/BimbolsOFC/Voxel-Studio.
- Presentation-Assets/scene-settings.png e avatar.png, capturas reais da aplicação.
- PROGRESS.md.
