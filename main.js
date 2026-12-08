// === Ligação com o SunTech CRM (Supabase) ===
// Mesma URL e mesma chave "publishable" do arquivo .env do CRM.
// Essa chave é pública por natureza: o banco só permite que visitantes
// registrem pedidos (função registrar_lead_do_site), nunca ler dados.
// NUNCA coloque aqui a chave "secret".
const CRM_SUPABASE_URL = "https://bjvolvfezxufzgpczrxi.supabase.co";
const CRM_SUPABASE_KEY = "sb_publishable_Wtaskues7ybBhaVUfGhnEw_rbdR-Qnt";

// Número que recebe as conversas do site (somente dígitos, com 55 e DDD)
const WHATSAPP_EMPRESA = "5569992077649";

function apenasDigitos(v) { return String(v || "").replace(/\D/g, ""); }

// Grava o pedido no CRM. Não bloqueia o visitante: se falhar, o WhatsApp abre do mesmo jeito.
// "keepalive" deixa o envio terminar mesmo que a página mude de aba.
function registrarNoCRM(dados) {
  try {
    return fetch(CRM_SUPABASE_URL + "/rest/v1/rpc/registrar_lead_do_site", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json", "apikey": CRM_SUPABASE_KEY },
      body: JSON.stringify({
        p_nome: dados.nome,
        p_telefone: dados.telefone,
        p_tipo: "orcamento",
        p_origem: dados.origem,
        p_mensagem: (dados.mensagem || "").slice(0, 1000),
        p_email: dados.email || null,
        p_cidade: dados.cidade || null,
        p_consumo_kwh: dados.consumo ? Math.round(Number(dados.consumo)) : null
      })
    }).then(function (r) {
      if (!r.ok) r.text().then(function (e) { console.warn("CRM: pedido não registrado", r.status, e); });
    }).catch(function (e) { console.warn("CRM: falha de conexão", e); });
  } catch (e) { console.warn("CRM: erro ao registrar", e); }
}

document.addEventListener("DOMContentLoaded", function () {

  // === Menu Mobile ===
  const mobileMenuButton = document.getElementById("mobile-menu-button");
  const mobileMenu = document.getElementById("mobile-menu");

  if (mobileMenuButton && mobileMenu) {
    mobileMenuButton.addEventListener("click", function () {
      mobileMenu.classList.toggle("hidden");
    });

    mobileMenu.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => mobileMenu.classList.add("hidden"));
    });
  }

  // === Gerar Projetos Dinamicamente ===
  const projectsGrid = document.getElementById("projects-grid");
  if (projectsGrid) {
    const projects = [
      { id: 1, location: "Porto Velho - RO", type: "Residencial", kWp: 3.5, savings: 350 },
      { id: 2, location: "Porto Velho - RO", type: "Residencial", kWp: 7.0, savings: 700 },
      { id: 3, location: "Porto Velho - RO", type: "Residencial", kWp: 10.5, savings: 1050 },
      { id: 4, location: "Porto Velho - RO", type: "Residencial", kWp: 14.0, savings: 1400 },
      { id: 5, location: "Porto Velho - RO", type: "Residencial", kWp: 17.5, savings: 1750 },
      { id: 6, location: "Porto Velho - RO", type: "Residencial", kWp: 21.0, savings: 2100 },
    ];

    const fragment = document.createDocumentFragment();
    projects.forEach((project) => {
      const card = document.createElement("div");
      card.className = "bg-white/10 backdrop-blur-sm rounded-lg overflow-hidden hover:bg-white/20 transition-colors";
      card.innerHTML = `
        <div class="h-48 relative">
          <img src="img/projeto-${project.id}.webp" alt="Projeto ${project.id}" class="w-full h-full object-cover" loading="lazy" decoding="async" width="800" height="800">
        </div>
        <div class="p-4">
          <h3 class="font-semibold text-lg mb-1">Projeto em ${project.location}</h3>
          <p class="text-sm opacity-90 mb-2">Sistema de ${project.kWp.toFixed(1)} kWp - ${project.type}</p>
          <p class="text-sm opacity-80">Economia mensal estimada: R$ ${project.savings.toFixed(2)}</p>
        </div>
      `;
      fragment.appendChild(card);
    });
    projectsGrid.appendChild(fragment);
  }

  // === Envio do formulário para o WhatsApp ===
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();

      // Captura os dados do formulário
      const nome = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const telefone = document.getElementById("phone").value.trim();
      const cidade = document.getElementById("city").value.trim();
      const consentimento = document.getElementById("consentimento");
      const tipo = document.getElementById("tipo").value;
      const potencia = document.getElementById("potencia").value.trim();
      const mensagem = document.getElementById("message").value.trim();

      if (!nome || !email || !telefone) {
        alert("Por favor, preencha pelo menos Nome, E-mail e Telefone.");
        return;
      }
      const digitos = apenasDigitos(telefone);
      if (digitos.length < 10 || digitos.length > 13) {
        alert("Informe o telefone com DDD. Ex.: (69) 99999-9999");
        return;
      }
      if (consentimento && !consentimento.checked) {
        alert("Para enviar, marque a autorização de uso dos seus dados para contato.");
        return;
      }

      const numeroEmpresa = WHATSAPP_EMPRESA;

      const sun = String.fromCodePoint(0x2600);
      const bust = String.fromCodePoint(0x1F464);
      const mail = String.fromCodePoint(0x1F4E7);
      const phone = String.fromCodePoint(0x1F4F1);
      const id = String.fromCodePoint(0x1F194);
      const cityIcon = String.fromCodePoint(0x1F3D9);
      const pin = String.fromCodePoint(0x1F4CD);
      const build = String.fromCodePoint(0x1F3D7);
      const zap = String.fromCodePoint(0x26A1);
      const memo = String.fromCodePoint(0x1F4DD);
      const check = String.fromCodePoint(0x2705);

      const texto =
        `${sun} *Novo Pedido de Orçamento - SunTech Solar* ${sun}\n\n` +
        `${bust} *Nome:* ${nome}\n` +
        `${mail} *E-mail:* ${email}\n` +
        `${phone} *Telefone:* ${telefone}\n` +
        `${cityIcon} *Cidade:* ${cidade}\n` +
        `\n` +
        `${build} *Tipo de Projeto:* ${tipo}\n` +
        `${zap} *Potência Estimada:* ${potencia} kWp\n\n` +
        `${memo} *Mensagem adicional:*\n${mensagem}\n\n` +
        `${check} *Enviado via Formulário do Site*`;

      // 1) registra o pedido no CRM (sem esperar a resposta)
      registrarNoCRM({
        nome: nome, telefone: telefone, email: email, cidade: cidade, origem: "formulario",
        mensagem: [
          tipo ? "Tipo de projeto: " + tipo : "",
          potencia ? "Potência estimada: " + potencia + " kWp" : "",
          mensagem
        ].filter(Boolean).join(" | ")
      });

      // 2) abre o WhatsApp, como antes
      const url = "https://api.whatsapp.com/send?phone=" + numeroEmpresa + "&text=" + encodeURIComponent(texto);
      window.open(url, "_blank");

      const successModal = document.getElementById("success-modal");
      if (successModal) {
        successModal.classList.remove("hidden");
        contactForm.reset();
      }
    });
    // === Modal de Sucesso ===
    const closeModalBtn = document.getElementById("close-modal");
    const successModal = document.getElementById("success-modal");
    const modalOverlay = document.getElementById("modal-overlay");

    if (closeModalBtn && successModal) {
      closeModalBtn.addEventListener("click", () => successModal.classList.add("hidden"));
      if (modalOverlay) {
        modalOverlay.addEventListener("click", () => successModal.classList.add("hidden"));
      }
    }
  }

  // === Chatbot ===
  const toggle = document.getElementById("chatbot-toggle");
  const box = document.getElementById("chatbot-box");
  const closeBtn = document.getElementById("chatbot-close");
  const sendBtn = document.getElementById("chatbot-send");
  const input = document.getElementById("chatbot-input");
  const messages = document.getElementById("chatbot-messages");

  let etapa = 0;
  let tipoFluxo = "";
  let dados = { nome: "", telefone: "", cidade: "", tipoProjeto: "", consumo: "", area: "", placa: "", quantidade: "" };

  // Função para validar números
  function validarNumero(v) { return !isNaN(v) && Number(v) > 0; }

  // Digitando...
  function botDigitando() {
    const div = document.createElement("div");
    div.id = "digitando";
    div.classList.add("text-gray-500", "text-xs");
    div.textContent = "Digitando...";
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }
  function removerDigitando() {
    const d = document.getElementById("digitando");
    if (d) d.remove();
  }

  // Adicionar mensagem ao chat
  function msg(texto, tipo) {
    removerDigitando();
    const div = document.createElement("div");
    div.classList.add("p-2", "rounded-lg", "max-w-[80%]");
    if (tipo === "user") div.classList.add("bg-[#FFB700]/20", "text-right", "ml-auto");
    else div.classList.add("bg-gray-100", "text-gray-800");
    div.textContent = texto; // texto puro: o que o visitante digita nunca vira HTML
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  // Botões iniciais
  function botoesInicio() {
    const div = document.createElement("div");
    div.classList.add("flex", "flex-col", "gap-3", "mt-3");

    const b1 = document.createElement("button");
    b1.textContent = "📞 Atendimento";
    b1.classList.add("bg-[#25D366]", "text-white", "px-3", "py-2", "rounded-lg");
    b1.onclick = () => { tipoFluxo = "orcamento"; div.remove(); msg(b1.textContent, "user"); perguntarNome(); };

    const b2 = document.createElement("button");
    b2.textContent = "⚡ Realizar Simulação";
    b2.classList.add("bg-[#004C01]", "text-white", "px-3", "py-2", "rounded-lg");
    b2.onclick = () => { tipoFluxo = "simulacao"; div.remove(); msg(b2.textContent, "user"); perguntarNome(); };

    div.append(b1, b2);
    messages.appendChild(div);
  }

  // WhatsApp
  function botaoWhats() {
    const existente = document.getElementById("whatsapp-btn");
    if (existente) existente.remove();

    const numero = WHATSAPP_EMPRESA;
    let mensagem = "";

    if (tipoFluxo === "orcamento") {
      mensagem =
        "☀️ *Novo Pedido de Atendimento - SunTech Solar* ☀️\n\n" +
        "Olá! Suntech, tenho interesse em atendimento.\n\n" +
        `👤 *Nome:* ${dados.nome}\n` +
        `📱 *Telefone:* ${dados.telefone}\n` +
        `🏙️ *Cidade:* ${dados.cidade}\n` +
        `🏗️ *Tipo de Projeto:* ${dados.tipoProjeto}\n` +
        `⚡ *Consumo:* ${dados.consumo} kWh\n\n` +
        "✅ *Enviado via Assistente da Suntech Solar*";
    } else {
      mensagem =
        "☀️ *Novo Pedido de Simulação - SunTech Solar* ☀️\n\n" +
        "Olá! Tenho interesse em realizar uma simulação.\n\n" +
        `👤 *Nome:* ${dados.nome}\n` +
        `📱 *Telefone:* ${dados.telefone}\n` +
        `🏙️ *Cidade:* ${dados.cidade}\n` +
        `🏗️ *Tipo de Projeto:* ${dados.tipoProjeto || "Não informado"}\n` +
        `⚡ *Consumo:* ${dados.consumo} kWh\n` +
        `📐 *Área:* ${dados.area} m²\n` +
        `🔋 *Potência da Placa:* ${dados.placa}W\n` +
        `🧱 *Quantidade de Placas:* ${dados.quantidade}\n\n` +
        "✅ *Enviado via Assistente da Suntech Solar*";
    }

    // normaliza e codifica
    const mensagemNormalizada = mensagem.normalize("NFC");
    const encoded = encodeURIComponent(mensagemNormalizada);
    const link = `https://api.whatsapp.com/send?phone=${numero}&text=${encoded}`;


    const btn = document.createElement("a");
    btn.id = "whatsapp-btn";
    btn.href = link;
    btn.target = "_blank";
    btn.textContent = "📞 Autorizo e envio no WhatsApp";
    btn.classList.add("block", "mt-3", "bg-[#25D366]", "text-white", "py-2", "rounded-md", "text-center");
    // o clique no botão é o consentimento: registra o pedido no CRM e segue para o WhatsApp
    btn.addEventListener("click", () => {
      if (btn.dataset.registrado) return;
      btn.dataset.registrado = "1";
      const simulacao = tipoFluxo !== "orcamento";
      registrarNoCRM({
        nome: dados.nome, telefone: dados.telefone, cidade: dados.cidade, consumo: dados.consumo,
        origem: simulacao ? "chatbot_simulacao" : "chatbot_orcamento",
        mensagem: [
          "Tipo de projeto: " + (dados.tipoProjeto || "não informado"),
          simulacao ? "Área: " + dados.area + " m² | Placa: " + dados.placa + " W | Quantidade: " + dados.quantidade : ""
        ].filter(Boolean).join(" | ")
      });
    });
    msg("Ao clicar no botão abaixo, você autoriza a Suntech Solar a registrar seus dados (nome, telefone, cidade e consumo) para entrar em contato sobre o seu pedido, conforme a LGPD.", "bot");
    messages.appendChild(btn);

    reiniciarBtn();
  }

  function reiniciarBtn() {
    const btn = document.createElement("button");
    btn.textContent = "🔄 Nova conversa";
    btn.classList.add("block", "w-full", "mt-2", "bg-gray-200", "py-2", "rounded-md");
    btn.onclick = () => resetarChat();
    messages.appendChild(btn);
  }

  function perguntarNome() {
    etapa = 1;
    botDigitando();
    setTimeout(() => msg("Qual o seu nome completo?", "bot"), 600);
  }

  // Processar etapas
  function processar() {
    const texto = input.value.trim();
    if (!texto) return;
    input.value = "";
    msg(texto, "user");

    switch (etapa) {
      case 1:
        dados.nome = texto;
        etapa = 11;
        botDigitando();
        setTimeout(() => msg("Qual o seu WhatsApp com DDD? (ex: 69 99999-9999)", "bot"), 600);
        break;

      case 11: {
        const dig = apenasDigitos(texto);
        if (dig.length < 10 || dig.length > 13) {
          return msg("Informe o número com DDD, por favor 📱 (ex: 69 99999-9999)", "bot");
        }
        dados.telefone = texto;
        etapa = 2;
        botDigitando();
        setTimeout(() => msg("Qual cidade você mora?", "bot"), 600);
        break;
      }

      case 2:
        if (!/[a-zA-ZÀ-ú]/.test(texto)) {
          return msg("Por favor, informe o nome da cidade corretamente 🏙️", "bot");
        }

        dados.cidade = texto;
        etapa = 3;
        botDigitando();
        setTimeout(() => msg("Qual seu tipo de projeto? (Residencial, Comercial ou Industrial)", "bot"), 600);
        break;

      case 3:
        const tipoProjeto = texto.toLowerCase();

        if (!["residencial", "comercial", "industrial"].includes(tipoProjeto)) {
          return msg("Escolha uma opção válida: Residencial, Comercial ou Industrial 🏗️", "bot");
        }

        dados.tipoProjeto = texto;
        etapa = 4;
        botDigitando();
        setTimeout(() => msg("Qual o consumo médio mensal (em kWh)?", "bot"), 600);
        break;

      case 4:
        if (!validarNumero(texto)) return msg("Por favor, informe um número válido 🧮", "bot");
        dados.consumo = texto;

        if (tipoFluxo === "orcamento") {
          botaoWhats();
        } else {
          etapa = 5;
          botDigitando();
          setTimeout(() => msg("Qual o tamanho da área disponível (m²)?", "bot"), 600);
        }
        break;

      case 5:
        if (!validarNumero(texto)) return msg("Digite um valor numérico válido 🙂", "bot");
        dados.area = texto;
        etapa = 6;
        botDigitando();
        setTimeout(() => msg("Qual a potência da placa? (ex: 550W)", "bot"), 600);
        break;

      case 6:
        if (!validarNumero(texto)) return msg("Informe apenas números (ex: 550) 📌", "bot");
        dados.placa = texto;
        etapa = 7;
        botDigitando();
        setTimeout(() => msg("Quantas placas deseja instalar?", "bot"), 600);
        break;

      case 7:
        if (!validarNumero(texto)) return msg("Digite uma quantidade válida 😊", "bot");
        dados.quantidade = texto;
        botaoWhats();
        break;
    }

  }

  sendBtn.onclick = processar;
  input.addEventListener("keypress", e => { if (e.key === "Enter") processar(); });

  // Resetar conversa ao fechar
  function resetarChat() {
    etapa = 0;
    tipoFluxo = "";
    messages.innerHTML = "";
    iniciarSaudacao();
  }

  // Abrir / Fechar chat
  toggle.onclick = () => { box.classList.remove("hidden"); toggle.classList.add("hidden"); messages.innerHTML = ""; iniciarSaudacao(); }; // limpa as mensagens
  closeBtn.onclick = () => { box.classList.add("hidden"); toggle.classList.remove("hidden"); }; // Não chamar resetarChat aqui 

  // Saudação inicial
  function iniciarSaudacao() {
    msg("👋 Olá! Eu sou o assistente da Suntech Solar.", "bot");
    setTimeout(() => {
      msg("Como posso te ajudar hoje?", "bot");
      botoesInicio();
    }, 800);
  }

});
