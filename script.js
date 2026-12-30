/* =========================================================
   REINALDO NOBRE TÉCNICO ELETRICISTA — SCRIPT.JS
   Interações: menu mobile, contadores, FAQ, reveal, form
   ========================================================= */

(function () {
  'use strict';

  /* ============ UTILITÁRIOS ============ */
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

  /* =========================================================
     1. HEADER — efeito ao rolar + link ativo
     ========================================================= */
  const header = $('#header');
  const navLinks = $$('.nav a');
  const sections = $$('section[id]');

  function handleScroll() {
    const scrollY = window.scrollY;

    // Header com sombra ao rolar
    if (scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Link ativo conforme seção visível
    let currentSection = '';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 120;
      if (scrollY >= sectionTop) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('active');
      }
    });

    // Botão voltar ao topo
    toggleBackToTop(scrollY);
  }

  window.addEventListener('scroll', handleScroll, { passive: true });

  /* =========================================================
     2. MENU MOBILE
     ========================================================= */
  const menuToggle = $('#menuToggle');
  const nav = $('#nav');

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      nav.classList.toggle('open');

      const icon = menuToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-xmark');
      }
    });

    // Fecha o menu ao clicar em um link
    $$('.nav a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        const icon = menuToggle.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-xmark');
        }
      });
    });

    // Fecha o menu ao clicar fora
    document.addEventListener('click', (e) => {
      if (
        nav.classList.contains('open') &&
        !nav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        nav.classList.remove('open');
        const icon = menuToggle.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-xmark');
        }
      }
    });
  }

  /* =========================================================
     3. SCROLL SUAVE (fallback + compensação do header)
     ========================================================= */
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#' || href.length < 2) return;

      const target = $(href);
      if (!target) return;

      e.preventDefault();

      const headerHeight = header ? header.offsetHeight : 0;
      const targetPosition = target.offsetTop - headerHeight - 10;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth',
      });
    });
  });

  /* =========================================================
     4. CONTADORES ANIMADOS (hero stats)
     ========================================================= */
  const counters = $$('[data-count]');
  let countersAnimated = false;

  function animateCounters() {
    if (countersAnimated) return;

    counters.forEach((counter) => {
      const target = parseInt(counter.getAttribute('data-count'), 10);
      if (isNaN(target)) return;

      const duration = 1600;
      const start = performance.now();

      function update(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);

        // Easing easeOutCubic para desacelerar no final
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.floor(eased * target);

        counter.textContent = value;

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          counter.textContent = target;
        }
      }

      requestAnimationFrame(update);
    });

    countersAnimated = true;
  }

  // Dispara contador quando o hero fica visível
  if ('IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounters();
            counterObserver.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );

    const heroStats = $('.hero-stats');
    if (heroStats) counterObserver.observe(heroStats);
  } else {
    // Fallback para navegadores antigos
    animateCounters();
  }

  /* =========================================================
     5. FAQ ACCORDION
     ========================================================= */
  const faqItems = $$('.faq-item');

  faqItems.forEach((item) => {
    const question = $('.faq-question', item);
    if (!question) return;

    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Fecha todos
      faqItems.forEach((other) => other.classList.remove('active'));

      // Abre o clicado (se não estava ativo)
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  // Abre o primeiro FAQ por padrão
  if (faqItems.length > 0) {
    faqItems[0].classList.add('active');
  }

  /* =========================================================
     6. REVEAL ON SCROLL (animações de entrada)
     ========================================================= */
  function applyRevealClasses() {
    const revealTargets = [
      '.section-header',
      '.sobre-text',
      '.info-card',
      '.servico-card',
      '.diferencial-item',
      '.step',
      '.depoimento-card',
      '.faq-item',
      '.contato-item',
      '.contato-form',
      '.privacidade-content',
    ];

    revealTargets.forEach((selector) => {
      $$(selector).forEach((el) => {
        if (!el.classList.contains('reveal')) {
          el.classList.add('reveal');
        }
      });
    });
  }

  function initRevealObserver() {
    if (!('IntersectionObserver' in window)) {
      $$('.reveal').forEach((el) => el.classList.add('visible'));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -60px 0px',
      }
    );

    $$('.reveal').forEach((el) => revealObserver.observe(el));
  }

  applyRevealClasses();
  initRevealObserver();

  /* =========================================================
     7. VOLTAR AO TOPO
     ========================================================= */
  const backToTop = $('#backToTop');

  function toggleBackToTop(scrollY) {
    if (!backToTop) return;

    if (scrollY > 500) {
      backToTop.classList.add('show');
    } else {
      backToTop.classList.remove('show');
    }
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    });
  }

  /* =========================================================
     8. FORMULÁRIO — Envio via WhatsApp
     ========================================================= */
  const contatoForm = $('#contatoForm');

  if (contatoForm) {
    contatoForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nome = $('#nome').value.trim();
      const telefone = $('#telefone').value.trim();
      const email = $('#email').value.trim();
      const mensagem = $('#mensagem').value.trim();

      // Validação básica
      if (!nome || !telefone || !mensagem) {
        showToast('Por favor, preencha os campos obrigatórios.', 'error');
        return;
      }

      // Monta a mensagem
      let texto = `*Novo contato pelo site* ⚡%0A%0A`;
      texto += `*Nome:* ${encodeURIComponent(nome)}%0A`;
      texto += `*Telefone:* ${encodeURIComponent(telefone)}%0A`;
      if (email) texto += `*E-mail:* ${encodeURIComponent(email)}%0A`;
      texto += `*Mensagem:* ${encodeURIComponent(mensagem)}`;

      const whatsappURL = `https://wa.me/5527992881402?text=${texto}`;

      // Feedback visual
      showToast('Redirecionando para o WhatsApp...', 'success');

      setTimeout(() => {
        window.open(whatsappURL, '_blank', 'noopener');
        contatoForm.reset();
      }, 700);
    });
  }

  /* =========================================================
     9. MÁSCARA DE TELEFONE (simples)
     ========================================================= */
  const telefoneInput = $('#telefone');

  if (telefoneInput) {
    telefoneInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');

      if (value.length > 11) value = value.slice(0, 11);

      if (value.length > 10) {
        value = value.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
      } else if (value.length > 6) {
        value = value.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3');
      } else if (value.length > 2) {
        value = value.replace(/^(\d{2})(\d+)$/, '($1) $2');
      } else if (value.length > 0) {
        value = value.replace(/^(\d+)$/, '($1');
      }

      e.target.value = value;
    });
  }

  /* =========================================================
     10. TOAST (notificações) — CSS inline para funcionar
     ========================================================= */
  function showToast(message, type = 'info') {
    // Remove toast anterior se existir
    const existing = $('.toast-custom');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast-custom toast-${type}`;
    toast.textContent = message;

    // Estilos inline (para não depender de CSS externo)
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '100px',
      left: '50%',
      transform: 'translateX(-50%) translateY(20px)',
      background: type === 'success' ? '#25D366' : type === 'error' ? '#E53E3E' : '#0A1F44',
      color: '#FFFFFF',
      padding: '14px 26px',
      borderRadius: '50px',
      fontSize: '0.9rem',
      fontWeight: '600',
      boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
      zIndex: '9999',
      opacity: '0',
      transition: 'opacity 0.3s ease, transform 0.3s ease',
      fontFamily: "'Poppins', sans-serif",
      pointerEvents: 'none',
      maxWidth: '90vw',
      textAlign: 'center',
    });

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(20px)';
      setTimeout(() => toast.remove(), 350);
    }, 3000);
  }

  /* =========================================================
     11. ANO ATUAL NO FOOTER
     ========================================================= */
  const yearSpan = $('#year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  /* =========================================================
     12. LAZY LOADING DE IMAGENS (caso adicione imagens depois)
     ========================================================= */
  if ('loading' in HTMLImageElement.prototype) {
    $$('img').forEach((img) => {
      if (!img.hasAttribute('loading')) {
        img.setAttribute('loading', 'lazy');
      }
    });
  }

  /* =========================================================
     13. FOCO NO CAMPO — efeito suave ao clicar em "Orçamento"
     ========================================================= */
  $$('a[href="#contato"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setTimeout(() => {
        const nomeInput = $('#nome');
        if (nomeInput) nomeInput.focus({ preventScroll: true });
      }, 800);
    });
  });

  /* =========================================================
     14. INICIALIZAÇÃO
     ========================================================= */
  // Roda uma vez no carregamento
  handleScroll();

  // Log discreto para desenvolvedores
  console.log(
    '%c⚡ Reinaldo Nobre Técnico Eletricista',
    'color: #FFD400; background: #0A1F44; font-size: 14px; padding: 6px 12px; border-radius: 6px; font-weight: bold;'
  );
  console.log(
    '%cSite carregado com sucesso!',
    'color: #25D366; font-weight: 600;'
  );
})();
