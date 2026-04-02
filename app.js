// ══════════════════════════════════════════════════════════
//  SELEÇÃO DOS ELEMENTOS DO DOM
//  Buscamos cada elemento pelo id definido no HTML.
// ══════════════════════════════════════════════════════════

const form           = document.getElementById('form-cadastro');
const inputNome      = document.getElementById('nome');
const inputEmail     = document.getElementById('email');
const inputCelular   = document.getElementById('celular');
const inputSenha     = document.getElementById('senha');
const inputConfirmar = document.getElementById('confirmar-senha');
const btnSubmit      = document.getElementById('btn-submit');
const msgSucesso     = document.getElementById('msg-sucesso');


// ══════════════════════════════════════════════════════════
//  MÁSCARA DO CELULAR
//  Formata automaticamente enquanto o usuário digita:
//  entrada: "11987654321"  →  saída: "(11) 98765-4321"
// ══════════════════════════════════════════════════════════

inputCelular.addEventListener('input', function () {
  // Remove tudo que não for número
  let valor = this.value.replace(/\D/g, '');

  // Aplica a máscara progressivamente conforme o usuário digita
  if (valor.length <= 2) {
    valor = valor.replace(/^(\d{0,2})/, '($1');
  } else if (valor.length <= 7) {
    valor = valor.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
  } else {
    valor = valor.replace(/^(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
  }

  // Atualiza o campo com o valor formatado
  this.value = valor;
});


// ══════════════════════════════════════════════════════════
//  HABILITAR / DESABILITAR BOTÃO CONFORME AS SENHAS
//  Observa os dois campos de senha em tempo real.
//  O botão só fica ativo quando ambos têm valor E são iguais.
// ══════════════════════════════════════════════════════════

function verificarSenhas() {
  const senha    = inputSenha.value;
  const confirma = inputConfirmar.value;

  // Só avalia quando o campo de confirmação tiver algo digitado
  if (confirma.length > 0) {
    if (senha === confirma) {
      // ✅ Coincidem: verde nos dois campos, limpa mensagem de erro
      inputSenha.classList.remove('campo-erro');
      inputSenha.classList.add('campo-valido');
      inputConfirmar.classList.remove('campo-erro');
      inputConfirmar.classList.add('campo-valido');
      document.getElementById('erro-confirmar-senha').textContent = '';
    } else {
      // ❌ Divergem: vermelho no campo de confirmação, mensagem visível
      inputSenha.classList.remove('campo-valido');
      inputConfirmar.classList.remove('campo-valido');
      inputConfirmar.classList.add('campo-erro');
      document.getElementById('erro-confirmar-senha').textContent = 'As senhas não coincidem.';
    }
  } else {
    // Campo de confirmação vazio: remove qualquer estado visual
    inputSenha.classList.remove('campo-valido', 'campo-erro');
    inputConfirmar.classList.remove('campo-valido', 'campo-erro');
    document.getElementById('erro-confirmar-senha').textContent = '';
  }

  // Habilita o botão só quando ambos têm valor e são iguais
  const coincidem = senha.length > 0 && confirma.length > 0 && senha === confirma;
  btnSubmit.disabled = !coincidem;
}

// Escuta qualquer digitação nos dois campos de senha
inputSenha.addEventListener('input', verificarSenhas);
inputConfirmar.addEventListener('input', verificarSenhas);


// ══════════════════════════════════════════════════════════
//  FUNÇÕES DE VALIDAÇÃO
//  Cada função verifica um campo e retorna true (válido)
//  ou false (inválido), além de exibir/limpar a mensagem.
// ══════════════════════════════════════════════════════════

/**
 * Exibe uma mensagem de erro abaixo do campo.
 * @param {HTMLElement} input    - O input com problema
 * @param {string}      idErro   - O id do <span class="erro">
 * @param {string}      mensagem - Texto da mensagem de erro
 */
function mostrarErro(input, idErro, mensagem) {
  input.classList.add('campo-erro');                      // borda vermelha
  document.getElementById(idErro).textContent = mensagem; // exibe mensagem
}

/**
 * Limpa o estado de erro de um campo.
 * @param {HTMLElement} input  - O input a limpar
 * @param {string}      idErro - O id do <span class="erro">
 */
function limparErro(input, idErro) {
  input.classList.remove('campo-erro'); // remove borda vermelha
  document.getElementById(idErro).textContent = '';        // limpa mensagem
}

// ── Valida o nome (obrigatório, mínimo 3 caracteres) ──
function validarNome() {
  const valor = inputNome.value.trim(); // .trim() remove espaços nas bordas

  if (valor === '') {
    mostrarErro(inputNome, 'erro-nome', 'O nome é obrigatório.');
    return false;
  }
  if (valor.length < 3) {
    mostrarErro(inputNome, 'erro-nome', 'Digite pelo menos 3 caracteres.');
    return false;
  }

  limparErro(inputNome, 'erro-nome');
  return true;
}

// ── Valida o e-mail (obrigatório + formato válido) ──
function validarEmail() {
  const valor = inputEmail.value.trim();

  if (valor === '') {
    mostrarErro(inputEmail, 'erro-email', 'O e-mail é obrigatório.');
    return false;
  }

  // Regex simples para verificar formato de e-mail
  const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!formatoEmail.test(valor)) {
    mostrarErro(inputEmail, 'erro-email', 'Digite um e-mail válido.');
    return false;
  }

  limparErro(inputEmail, 'erro-email');
  return true;
}

// ── Valida o celular (obrigatório + máscara completa) ──
function validarCelular() {
  const valor = inputCelular.value;

  if (valor === '') {
    mostrarErro(inputCelular, 'erro-celular', 'O celular é obrigatório.');
    return false;
  }

  // Celular com DDD deve ter 15 caracteres: (xx) xxxxx-xxxx
  if (valor.length < 15) {
    mostrarErro(inputCelular, 'erro-celular', 'Digite o número completo com DDD.');
    return false;
  }

  limparErro(inputCelular, 'erro-celular');
  return true;
}

// ── Valida a senha (obrigatória, mínimo 6 caracteres) ──
function validarSenha() {
  const valor = inputSenha.value;

  if (valor === '') {
    mostrarErro(inputSenha, 'erro-senha', 'A senha é obrigatória.');
    return false;
  }
  if (valor.length < 6) {
    mostrarErro(inputSenha, 'erro-senha', 'A senha deve ter pelo menos 6 caracteres.');
    return false;
  }

  limparErro(inputSenha, 'erro-senha');
  return true;
}

// ── Valida a confirmação de senha (deve ser igual à senha) ──
function validarConfirmarSenha() {
  const valor    = inputConfirmar.value;
  const senha    = inputSenha.value;

  if (valor === '') {
    mostrarErro(inputConfirmar, 'erro-confirmar-senha', 'Confirme sua senha.');
    return false;
  }
  if (valor !== senha) {
    mostrarErro(inputConfirmar, 'erro-confirmar-senha', 'As senhas não coincidem.');
    return false;
  }

  limparErro(inputConfirmar, 'erro-confirmar-senha');
  return true;
}


// ══════════════════════════════════════════════════════════
//  EVENTO DE SUBMIT DO FORMULÁRIO
//  Executado quando o usuário clica em "Criar conta".
// ══════════════════════════════════════════════════════════

form.addEventListener('submit', function (evento) {
  // Previne o comportamento padrão (recarregar a página)
  evento.preventDefault();

  // Executa todas as validações e armazena os resultados
  // (todas são chamadas mesmo se uma falhar, para exibir todos os erros de uma vez)
  const nomeValido      = validarNome();
  const emailValido     = validarEmail();
  const celularValido   = validarCelular();
  const senhaValida     = validarSenha();
  const confirmacaoValida = validarConfirmarSenha();

  // Se algum campo for inválido, para aqui
  if (!nomeValido || !emailValido || !celularValido || !senhaValida || !confirmacaoValida) {
    return;
  }

  // ── Todos os campos são válidos: monta o objeto com os dados ──
  const dadosDoFormulario = {
    nome:    inputNome.value.trim(),
    email:   inputEmail.value.trim(),
    celular: inputCelular.value,
    senha:   inputSenha.value,
    // ⚠️ Em projetos reais, NUNCA logue ou exiba a senha. Aqui é só para fins didáticos.
  };

  // Exibe os dados no console do navegador (F12 → Aba "Console")
  console.log('=== Dados do cadastro ===');
  console.log(dadosDoFormulario);

  // Exibe a mensagem de sucesso na tela
  msgSucesso.style.display = 'block';

  // Limpa o formulário após o envio
  form.reset();
});
