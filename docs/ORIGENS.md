# Origem dos recursos

Os recortes mantêm a resolução e o grau de detalhe das pranchas. Não houve sessão fotográfica. As pranchas completas só integram a documentação de referência.

| Recursos em public/art | Origem e tratamento |
|---|---|
| logo.svg, m.svg | Vetores desenhados para esta implementação com base no M e na assinatura aprovados |
| framboesa, pistache, limao, chocolate, mirtilo, baunilha | Macarons individuais da prancha desktop com máscaras de recorte |
| slot-0 a slot-5 | Vistas da montagem móvel, com adaptação de cor para chocolate e mirtilo |
| ballet, jardin, mesa, mimi | Recortes de embalagem, tecido e gravura das referências |
| scene-crown, heart, base, bow, table, light, lace | Camadas da torre, cetim, luz e fundo extraídas e recompostas a partir das pranchas |
| scene-lid, cream, foot, nut, chip, crumb, jasmine, flower | Partes e detalhes isolados do jardim de pistache |
| scene-berry, blue | Frutas das pranchas |
| scene-vanilla, cacao, zest, lavender | Ilustrações vetoriais feitas no script e rasterizadas para WebP |

Os nomes de todos os grupos scene usam o prefixo scene-. Todos os recursos rasterizados são WebP. Os scripts art.mjs e scene.mjs registram os recortes e máscaras. As caixas combinam papel em CSS, faces projetadas em perspectiva e desenhos SVG para laço e botânica. As outras cinco versões abertas usam os recortes do pistache com curvas de luminância e ingredientes próprios. Fotos de cada doce aberto e negativos de maior definição poderiam substituir essas aproximações.

Cormorant Garamond e Manrope seguem as licenças OFL incluídas nesta pasta. O site usa as fontes locais de @fontsource. O build dispensa serviços de fontes, som, rastreamento e rede externa.
