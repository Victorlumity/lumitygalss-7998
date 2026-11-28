# HOME · Vidro

Referência obrigatória: vídeo anexado. Barra preta quase opaca (#0b0a0e), em cápsula, 508 × 118 na referência de 800 px. Cinco alvos iguais com recuos nos extremos; lente vertical de vidro (~140 × 165 na referência), com base e topo prateados, borda fina azul-cinza, reflexos escuros no centro e brilho branco no ícone ativo. Ícones inativos cinza discretos. A lente desliza sem desmontar entre os cômodos, com leve elasticidade e redução de movimento se solicitada. O rótulo só fica visível na seleção.

Na prévia: fundo cinza frio próximo ao vídeo, texto grafite, margens largas, relógio e clima compactos, controles em cartões grafite. Tipografia de interface: sistema / Arial. O modo “Só o efeito” elimina o resto e centraliza a mesma barra no palco. A versão Home Assistant mantém os cartões nativos e o tema da instalação; só a barra e seus rótulos são definidos por este projeto.

Implementação: página React na web e adaptador Lovelace empacotado localmente para o dashboard fornecido. Sem API, login ou banco adicional. O YAML instalado mantém ações e IDs do arquivo original. A prévia não envia comandos a dispositivos.

### Atualização · Iluminação

Apenas os cartões de iluminação usam grade compacta 1:1, com ícone no alto, nome e estado na base. Acabamento grafite e âmbar discreto quando ligados; para o cartão nativo, manter as ações, o template e as cores de estado da instalação. TVs, áudio, ventilador, câmera, aspirador e barra de vidro continuam com o formato anterior.

### Apartamento 401 · Geral

A vista e o título passam a se chamar Apartamento 401. A primeira aba, Geral, exibe os cartões de todos os cômodos organizados pelos títulos originais. No final ficam também a câmera e a Judite, mantendo seus cartões nativos e serviços no Home Assistant. A barra ganha seis posições no painel, mas a demonstração isolada mantém as cinco do vídeo.
