# Cadastro de Usuário — Projeto de Exemplo UC2

Projeto didático de formulário de cadastro usando HTML, CSS e JavaScript puro (sem bibliotecas).
O objetivo é mostrar na prática os conceitos vistos em aula: DOM, eventos, funções, validação e máscara de entrada.

---

## Estrutura do projeto

```
cadastro-usuario/
├── index.html   → estrutura da página (o esqueleto)
├── style.css    → aparência e layout (a roupa)
└── app.js       → comportamento e lógica (o movimento)
```

Cada arquivo tem uma responsabilidade única. Essa separação é uma boa prática chamada **separação de responsabilidades** — facilita a leitura, a manutenção e o trabalho em equipe.

---

## index.html — Estrutura

### Por que `novalidate` no `<form>`?

```html
<form id="form-cadastro" novalidate>
```

O atributo `novalidate` desliga a validação nativa do navegador. Fazemos isso porque queremos **controlar as mensagens de erro nós mesmos**, via JavaScript, com textos em português e posicionamento personalizado.

### Por que o `<script>` fica no final do `<body>`?

```html
  ...
  <script src="app.js"></script>
</body>
```

O navegador lê o HTML de cima para baixo. Se o `<script>` estivesse no `<head>`, o JavaScript tentaria buscar elementos (como os inputs) que ainda não existem na página. Colocando no final, garantimos que **todo o HTML já foi carregado** antes de o JavaScript rodar.

### Por que cada campo tem um `<span class="erro">`?

```html
<input type="text" id="nome" ... />
<span class="erro" id="erro-nome"></span>
```

O `<span>` começa vazio e invisível. O JavaScript preenche o texto dele quando encontra um erro, e limpa quando o campo fica válido. Usar um elemento dedicado para a mensagem evita que o layout "pule" quando o erro aparece.

### Por que o botão começa com `disabled`?

```html
<button type="submit" id="btn-submit" disabled>Criar conta</button>
```

O botão desabilitado não pode ser clicado. O JavaScript só o habilita quando as senhas coincidem. Isso dá um **feedback imediato** ao usuário sem ele precisar submeter o formulário primeiro.

---

## style.css — Aparência

### CSS Custom Properties (variáveis)

```css
:root {
  --cor-primaria: #6D28D9;
  --cor-erro:     #DC2626;
  --cor-sucesso:  #059669;
  ...
}
```

As variáveis CSS são definidas em `:root` (que representa o elemento raiz da página) e podem ser usadas em qualquer parte do arquivo com `var(--nome-da-variavel)`. A vantagem é que, para mudar a cor principal do projeto inteiro, basta alterar **um único lugar**.

### Por que `box-sizing: border-box`?

```css
*, *::before, *::after {
  box-sizing: border-box;
}
```

Por padrão, quando você define `width: 200px` num elemento e adiciona `padding: 10px`, o elemento fica com 220px. Com `border-box`, o padding é incluído dentro da largura declarada — o elemento continua com 200px. Isso torna o layout muito mais previsível.

### Centralização com Flexbox

```css
body {
  display: flex;
  align-items: center;     /* centraliza na vertical */
  justify-content: center; /* centraliza na horizontal */
  min-height: 100vh;       /* ocupa 100% da altura da tela */
}
```

`100vh` significa 100% da altura da *viewport* (a área visível do navegador). Com Flexbox, centralizar um elemento na tela inteira leva apenas três linhas.

### Linha dupla com CSS Grid

```css
.linha-dupla {
  display: grid;
  grid-template-columns: 1fr 1fr; /* dois campos de igual largura */
  gap: 0 1rem;
}
```

`1fr` significa "uma fração do espaço disponível". Com `1fr 1fr`, os dois campos dividem o espaço igualmente. Em telas pequenas (menos de 480px), uma media query muda isso para coluna única:

```css
@media (max-width: 480px) {
  .linha-dupla {
    grid-template-columns: 1fr;
  }
}
```

### Classes de estado dos inputs

O CSS define três estados visuais para os campos:

| Classe         | Quando aparece              | Aparência                  |
|----------------|-----------------------------|----------------------------|
| *(padrão)*     | Campo neutro                | Borda cinza                |
| `.campo-erro`  | Campo com erro de validação | Borda vermelha, fundo rosado |
| `.campo-valido`| Senhas coincidindo          | Borda verde, fundo esverdeado |

O JavaScript adiciona e remove essas classes conforme a situação de cada campo.

---

## app.js — Lógica

### 1. Seleção dos elementos do DOM

```js
const inputNome = document.getElementById('nome');
```

`document.getElementById('nome')` procura no HTML o elemento com `id="nome"` e retorna uma referência a ele. A partir daí, podemos ler o valor digitado pelo usuário, adicionar classes, escutar eventos — tudo via JavaScript.

Fazemos isso uma única vez no início do arquivo e guardamos em variáveis (`const`), em vez de chamar `getElementById` toda vez que precisamos. Isso é mais eficiente e deixa o código mais limpo.

---

### 2. Máscara do celular

```js
inputCelular.addEventListener('input', function () {
  let valor = this.value.replace(/\D/g, ''); // remove tudo que não é número

  if (valor.length <= 2) {
    valor = valor.replace(/^(\d{0,2})/, '($1');
  } else if (valor.length <= 7) {
    valor = valor.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
  } else {
    valor = valor.replace(/^(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
  }

  this.value = valor;
});
```

O evento `input` dispara a cada caractere digitado. A lógica funciona em duas etapas:

**Etapa 1 — Limpeza:** `replace(/\D/g, '')` usa uma expressão regular para remover qualquer caractere que não seja dígito (`\D` = "não dígito", `/g` = "todos"). O usuário pode colar um número com pontos, traços ou espaços — tudo é removido, ficando só os números.

**Etapa 2 — Formatação progressiva:** Dependendo de quantos números o usuário já digitou, aplicamos uma máscara diferente:
- Até 2 dígitos → `(11`
- Até 7 dígitos → `(11) 98765`
- 8 ou mais     → `(11) 98765-4321`

> **Expressões regulares (regex):** são padrões para encontrar e manipular texto. `(\d{2})` captura exatamente 2 dígitos e `$1` os referencia na substituição. Parece assustador no início, mas é uma ferramenta muito usada no dia a dia do desenvolvimento.

---

### 3. Feedback em tempo real nas senhas

```js
function verificarSenhas() {
  const senha    = inputSenha.value;
  const confirma = inputConfirmar.value;

  if (confirma.length > 0) {
    if (senha === confirma) {
      // adiciona classe verde nos dois campos
      inputSenha.classList.add('campo-valido');
      inputConfirmar.classList.add('campo-valido');
    } else {
      // adiciona classe vermelha no campo de confirmação
      inputConfirmar.classList.add('campo-erro');
    }
  }

  const coincidem = senha.length > 0 && confirma.length > 0 && senha === confirma;
  btnSubmit.disabled = !coincidem;
}

inputSenha.addEventListener('input', verificarSenhas);
inputConfirmar.addEventListener('input', verificarSenhas);
```

A função `verificarSenhas` é conectada aos **dois campos**. Quando o usuário digita em qualquer um deles, a função roda e decide qual classe aplicar.

`classList.add()` e `classList.remove()` são métodos do DOM para manipular as classes CSS de um elemento sem sobrescrever as outras classes que ele já tem.

O botão é habilitado (`disabled = false`) somente quando as três condições são verdadeiras ao mesmo tempo: senha não vazia, confirmação não vazia, e iguais entre si. O operador `&&` exige que **todas** as condições sejam `true`.

---

### 4. Funções de validação reutilizáveis

Em vez de repetir o mesmo código para exibir e limpar erros, criamos duas funções genéricas:

```js
function mostrarErro(input, idErro, mensagem) {
  input.classList.add('campo-erro');
  document.getElementById(idErro).textContent = mensagem;
}

function limparErro(input, idErro) {
  input.classList.remove('campo-erro');
  document.getElementById(idErro).textContent = '';
}
```

Elas recebem o elemento e o id do span como **parâmetros**, então funcionam para qualquer campo do formulário. Esse princípio se chama **DRY** (*Don't Repeat Yourself* — não repita o mesmo código). Cada regra de validação fica na sua própria função:

| Função                  | O que verifica                          |
|-------------------------|-----------------------------------------|
| `validarNome()`         | Obrigatório, mínimo 3 caracteres        |
| `validarEmail()`        | Obrigatório, formato `x@x.x`            |
| `validarCelular()`      | Obrigatório, 15 caracteres (com máscara)|
| `validarSenha()`        | Obrigatória, mínimo 6 caracteres        |
| `validarConfirmarSenha()` | Obrigatória, deve ser igual à senha   |

Cada função retorna `true` se o campo é válido, ou `false` se não é.

---

### 5. Evento de submit

```js
form.addEventListener('submit', function (evento) {
  evento.preventDefault(); // impede o recarregamento da página

  const nomeValido        = validarNome();
  const emailValido       = validarEmail();
  const celularValido     = validarCelular();
  const senhaValida       = validarSenha();
  const confirmacaoValida = validarConfirmarSenha();

  if (!nomeValido || !emailValido || !celularValido || !senhaValida || !confirmacaoValida) {
    return; // para aqui se qualquer campo for inválido
  }

  const dadosDoFormulario = {
    nome:    inputNome.value.trim(),
    email:   inputEmail.value.trim(),
    celular: inputCelular.value,
    senha:   inputSenha.value,
  };

  console.log('=== Dados do cadastro ===');
  console.log(dadosDoFormulario);
});
```

**`evento.preventDefault()`** é essencial: o comportamento padrão de um formulário é enviar os dados para um servidor e recarregar a página. Como ainda não temos back-end, impedimos esse comportamento para processar tudo no próprio JavaScript.

**Todas as validações são chamadas juntas** (não em cadeia com `if/else if`). Assim, se o usuário clicou sem preencher nada, todos os erros aparecem de uma vez — não um por vez a cada clique.

**`console.log(dadosDoFormulario)`** imprime o objeto no console do navegador. Para ver: pressione `F12` → aba **Console**.

---

## Como abrir o projeto

1. Abra a pasta `cadastro-usuario` no VS Code
2. Clique com o botão direito no `index.html`
3. Selecione **"Open with Live Server"** (extensão Live Server)

Ou simplesmente dê dois cliques no `index.html` para abrir no navegador.

---

## Conceitos utilizados neste projeto

| Conceito             | Onde aparece                                      |
|----------------------|---------------------------------------------------|
| Seleção de elementos | `document.getElementById()` em app.js            |
| Eventos              | `addEventListener('input')`, `addEventListener('submit')` |
| Funções              | `validarNome()`, `mostrarErro()`, `verificarSenhas()` etc. |
| Condicionais         | `if / else` em todas as funções de validação      |
| Manipulação do DOM   | `classList.add/remove`, `textContent`, `disabled` |
| Expressões regulares | Máscara do celular e validação de e-mail          |
| CSS Variables        | `--cor-primaria`, `--cor-erro` etc. em style.css  |
| Flexbox e Grid       | Centralização do card e linha dupla das senhas    |
| Responsividade       | `@media (max-width: 480px)` em style.css          |
| Objeto JS            | `dadosDoFormulario` montado antes do console.log  |
