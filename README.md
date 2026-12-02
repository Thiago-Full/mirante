# Mirante · Estúdio de Análise Visual

O Mirante é uma aplicação web que entrega consultoria de imagem sincera e técnica para redes sociais (iniciando pelo Instagram). Através de Visão Computacional e IA, o sistema avalia a estética atual, o fundo, as cores e a composição de perfis e fotos, cruzando esses dados com o objetivo declarado pelo usuário.

## 🚀 Tecnologias

- **Front-end:** React 18, TypeScript (strict), Tailwind CSS, Framer Motion, Lucide React.
- **Processamento de Imagem:** HTML5 Canvas API (100% local).
- **Back-end:** Node.js, Fastify.
- **IA:** Google Gemini (`@google/genai` com Structured Outputs).
- **Privacidade:** Arquitetura Zero-Retention (nenhuma imagem é salva).

## ✨ Funcionalidades

- **Dois Modos de Operação:** Auditoria de Perfil Completo (prints do Instagram) e Auditoria de Foto Individual (Avatar ou Feed).
- **Leitura Matemática Local:** O navegador redimensiona a imagem, extrai as cores dominantes (HEX), brilho, saturação, contraste e temperatura antes de enviar para a IA.
- **Diagnóstico Sincero:** A IA atua como um Diretor de Arte implacável, identificando sabotadores visuais (problemas de iluminação, fundo poluído, poses) e sugerindo correções práticas.
- **Antes e Depois Visual:** Comparativo de como a imagem comunica hoje versus como ela deve comunicar após as mudanças.
- **Acessibilidade:** Leitor de diagnóstico via síntese de voz nativa (Web Speech API).
- **Exportação:** Geração de PDF do laudo completo.
- **Design Editorial:** Interface limpa com suporte a Dark Mode nativo.

## 🔒 Privacidade (Zero-Retention)

Nenhuma imagem enviada pelo usuário é salva em banco de dados, sistema de arquivos em disco ou bucket de armazenamento. O fluxo ocorre inteiramente em memória RAM:
1. O navegador redimensiona e extrai as métricas via Canvas.
2. A imagem em Base64 é enviada para o servidor Fastify.
3. O servidor repassa para a API do Gemini e descarta a imagem da memória imediatamente.
4. O preview da imagem existe apenas no estado volátil da sessão (React state).

## ⚙️ Como rodar o projeto localmente

1. Clone o repositório:
   ```bash
   git clone https://github.com/Thiago-Full/mirante.git
   cd mirante
Instale as dependências:

bash
npm install
Configure as variáveis de ambiente:
Crie um arquivo .env na raiz do projeto baseado no .env.example:

env
GEMINI_API_KEY=sua_chave_aqui
PORT=3001
Obtenha uma chave gratuita no Google AI Studio.

Inicie o servidor e o cliente:

bash
npm run dev
Acesse http://localhost:5173.

Projeto construído com foco em UX/UI editorial e privacidade de dados.

text

Depois de salvar o arquivo, rode no terminal:
```bash
git add README.md
git commit -m "docs: atualizando README para o nome Mirante"
git push origin main
