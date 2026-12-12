# Voxel Studio — apresentação do projeto

- [PowerPoint editável](VoxelStudio-Presentation.pptx)
- [PDF](VoxelStudio-Presentation.pdf)
- [Notas do apresentador](Presentation-Notes.md)
- [Imagens originais](Presentation-Assets/)

15 diapositivos em português europeu, formato 16:9, com a identidade existente do Voxel Studio. Texto, diagramas, conectores e tabela de compatibilidade são objetos nativos editáveis. As notas também estão integradas no PowerPoint.

Para editar no Canva, importar o ficheiro PPTX. A importação na interface do Canva e a abertura no Microsoft PowerPoint não foram ensaiadas nesta sessão. O pacote foi validado e reimportado pela biblioteca de apresentações. O PDF é uma exportação estática dos mesmos diapositivos renderizados.

As capturas mostram o renderizador real do build de produção, com perfil descartável e câmara/microfone desligados. Não representam uma sessão de jogo, OBS ou captura com uma pessoa. O diapositivo de compatibilidade distingue os ensaios automáticos de arranque dos ensaios de jogo/modelos ainda pendentes.

Revisão de 12 de dezembro de 2026: mantém o desenho e as capturas existentes. Atualiza as expressões automáticas, o Stream Deck autenticado com cenas guardadas, os 114 testes da aplicação, as combinações Sodium/Iris ensaiadas por versão e o roteiro. Fontes e condições constam das notas. A limitação de CPM 0.6.27c com Mod Menu 20.0.5 em Minecraft 26.2 mantém-se. O arranque com Iris não demonstra compatibilidade com todos os shader packs. Não foi publicada qualquer atualização.

Para regenerar: `scripts/build-presentation.mjs`, `scripts/export-presentation-pdf.py` e `scripts/verify-presentation.py`, com as dependências oficiais do runtime Codex. Definir `RUNTIME_NODE_MODULES`, `RUNTIME_PYTHON`, `VOXEL_PRESENTATION_SKILL` e `RUNTIME_POPPLER`. Usar `VOXEL_PPTX_NAME` com um novo nome para uma revisão: o finalizador não substitui ficheiros existentes. A verificação privada e os renders ficam em `work/upgrade-2026-12-10/presentation-build/`.

A revisão atual foi feita por importação e edição de elementos nativos, através de `scripts/update-presentation.mjs`. Este script usa o PPTX histórico de 10 de dezembro como origem e verifica o texto anterior de cada alteração. Não aplicar novamente ao ficheiro já atualizado. Os renders e recibos atuais ficam em `work/upgrade-2026-12-12/presentation-build/`. O script de construção original conserva o retrato histórico e não deve substituir a revisão atual sem reaplicar as alterações.

A segunda revisão aplica scripts/update-presentation-scenes.mjs à primeira revisão validada. Inclui os presets de cena, desfazer/refazer e o controlo por atalhos e telemóvel. Os renders e recibos desta etapa ficam em work/upgrade-2026-12-12/presentation-scenes/.


Revisão final deste passe, 12 de dezembro de 2026: 136 testes da aplicação, 60 testes Node e 29 testes Java por destino Fabric moderno. Atualiza hierarquia/sobreposições, calibração, biblioteca de avatares, canais estimados dos dedos para CPM, controlo OBS opcional, diagnósticos e modo seguro. As capturas reais anteriores são preservadas; não representam novos ensaios físicos nem uma sessão OBS. O roteiro mantém explícitos os presets de expressões e outros requisitos por concluir. O projeto completo continua em desenvolvimento e não foi publicado.

Esta revisão usa scripts/update-presentation-final-pass.mjs com o snapshot histórico docs/upgrade-2026-12-12/presentation-source-before-final-pass.pptx. Os renders/recibos atuais ficam em work/final-pass-20261212/presentation/ (final-r4 e validation-r4.json). Preserva texto, notas, tabela e 13 conectores nativos, além das imagens reais. A importação na interface Canva/PowerPoint continua por ensaiar.

Inspiration modes revision: VTuber Mode, Username Mode and Minecraft Mode are now explicit. The presentation includes the real camera-off packaged mode UI and optional avatar nametag. Username Mode has local head tracking, original pixel glyphs and clean/transparent outputs. Tests use actual production inference on a prerecorded reference clip; physical camera/OBS acceptance remains pending. No reference-person frames are distributed in this presentation. Current scripts/update-presentation-inspiration.mjs uses the preserved pre-mode source PPTX in docs/inspiration-2026-12-12; verification renders/receipts are in work/inspiration-20261212/presentation. Full original upgrade remains incomplete.
