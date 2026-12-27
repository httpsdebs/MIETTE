# MIETTE · Maison de Macarons

## Publicação

O [workflow MIETTE Pages](https://github.com/httpsdebs/MIETTE/actions/workflows/pages.yml) roda em cada push para main. Ele confere o TypeScript, gera a loja com Vite, executa os testes, publica dist no Pages e verifica o endereço público no Chrome com capturas. O artefato capturas-miette guarda as imagens por sete dias.

A fonte do site fica em web/index.html e src. O build para https://httpsdebs.github.io/MIETTE/ cria dist e atualiza index.html e assets na raiz para a publicação por branch. Ao preparar uma atualização, rode `npm test` e inclua os arquivos gerados da raiz. O teste `npm run browser -- --pages` abre só o endereço público do projeto.

## Avaliar localmente

Após instalar, rode `npm run offline`. Abra **entrega/MIETTE.html** em um navegador moderno com JavaScript ativo. A página inclui as imagens e fontes. Para ver a sequência sem precisar rolar, abra **entrega/MIETTE-percurso.html** e toque em **Iniciar percurso**. O percurso usa o próprio site, volta à torre, preenche a caixa e mostra as duas embalagens. Toque, use o teclado ou role para interromper e assumir o controle. O botão de reinício recarrega a página. A demonstração respeita a preferência do sistema por menos movimento.

- Use as setas do teclado ou deslize lateralmente no jardim. Em **Os sabores**, escolha um macaron e toque em **Adicionar à caixa**.
- Escolha a embalagem e o tamanho. Toque em dois espaços para trocar a posição dos doces. A grade ampliada também permite esse gesto.
- Complete a caixa, toque em **Ver caixa** e gire por arrasto ou botões. A sacola só muda quando você confirma. Valores fictícios configuráveis em src/shared.ts. Sem cobrança, envio ou coleta de dados pessoais.
- A persistência depende do armazenamento local do navegador. Um arquivo aberto diretamente pode ter armazenamento próprio ou restrito. Cada prévia pode ter sua própria sacola.

## Desenvolvimento

Use Node.js 22.22 ou compatível. No diretório do projeto, instale com `npm ci` e inicie com `npm run dev`. O Vite está configurado para a interface local. O servidor não é necessário para abrir os dois HTMLs.

| Comando | Resultado |
|---|---|
| `npm run offline` | Valida o TypeScript, gera dist e os dois HTMLs independentes |
| `npm test` | Refaz os HTMLs, testa o estado da caixa e executa os scripts exportados com eventos simulados |
| `npm run proofs` | Recompõe as provas de movimento em CPU com Sharp |
| `npm run browser` | Percorre o HTML local via Playwright e salva capturas em docs/navegador quando o Chromium estiver instalado e autorizado |

Para usar o Chrome instalado, execute `CHROME_CHANNEL=chrome npm run browser` no Linux. Os testes de navegador usam o arquivo local da demonstração. Para evitar misturar avaliações, o Playwright cria contextos isolados.

Consulte docs/ORIGENS.md para a origem dos recursos. As referências e provas geradas ficam apenas na cópia local.
