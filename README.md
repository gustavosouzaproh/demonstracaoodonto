# Aura Odontologia — apresentação fictícia

Modelo demonstrativo de uma clínica fictícia. Todas as fotografias foram geradas para esta apresentação. Clínica, profissional, depoimentos, resultados simulados, endereço e contato são fictícios. Nenhuma imagem de cliente da clínica original está incluída.

## Abrir o site

Extraia todo o ZIP antes de abrir o arquivo index.html. Mantenha index.html, styles.css, script.js e assets/ juntos. Abrir o HTML diretamente dentro do ZIP faz o navegador perder os estilos e imagens.

## Enviar ao GitHub

Envie todos os arquivos e pastas extraídos ao repositório, com index.html na raiz.

## Editar

- index.html: textos e referências das imagens.
- styles.css: aparência e responsividade.
- assets/: imagens fictícias e fontes.
- src/site.js: interações e animações; script.js é a versão pronta.

Com Node.js e npm instalados, execute npm ci, depois npm run dev. Para gerar a distribuição, execute npm run build; o resultado será salvo em dist/.

Os botões de contato da apresentação levam à seção de contato da página. Não abrem conversas nem ligações para um número real.

As imagens são geradas pelo recurso integrado de geração de imagens. Os briefs estão em IMAGENS.md. Os avisos de licença dos componentes e fontes estão em THIRD-PARTY-NOTICES.txt.

## SEO do portfólio

- URL pública: https://gustavosouzaproh.github.io/demonstracaoodonto/
- A página inicial e `sobre-o-projeto.html` são as URLs indexáveis de `sitemap.xml`. Privacidade, termos e a página de erro pedem `noindex`.
- Este é um site de projeto do GitHub Pages. Os rastreadores procuram `robots.txt` na raiz do domínio. Envie o sitemap diretamente nas ferramentas de busca enquanto o site usar o subdiretório do GitHub Pages.
- Para mudar de domínio, atualize a URL nas tags canônicas, nas tags sociais e no JSON-LD, nos links absolutos de `404.html`, no sitemap e no robots. Atualize `lastmod` somente quando a página correspondente mudar de forma significativa.
- Para verificar a propriedade no Search Console ou Bing Webmaster Tools, adicione as tags fornecidas ao `head` de `index.html`, no local sinalizado. Em uma hospedagem que publica `dist/`, o build aceita `GOOGLE_SITE_VERIFICATION` e `BING_SITE_VERIFICATION` com os tokens reais. Também é possível usar o arquivo de verificação fornecido pela plataforma.
- Caso instale GA4, use a propriedade real no `head` e revise a política de privacidade e as preferências de consentimento conforme a configuração. Os CTAs desta demonstração são âncoras internas e não representam contatos ou agendamentos concluídos.
