// ページトップへ戻るボタンの表示・動作
const toTopBtn = document.getElementById('to-top');

window.addEventListener('scroll', () => {
  toTopBtn.classList.toggle('is-visible', window.scrollY > 600);
});

toTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Meta Pixel: メール相談リンクのクリックを「Contact」イベントとして送信
document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
  link.addEventListener('click', () => {
    if (typeof fbq === 'function') {
      fbq('track', 'Contact');
    }
  });
});

// お問い合わせフォーム（Web3Forms）の送信処理
const contactForm = document.querySelector('.contact-form');
const contactFormStatus = document.querySelector('.contact-form__status');

if (contactForm && contactFormStatus) {
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitBtn = contactForm.querySelector('.contact-form__submit');
    submitBtn.disabled = true;

    contactFormStatus.hidden = true;
    contactFormStatus.classList.remove('contact-form__status--success', 'contact-form__status--error');

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(contactForm),
      });
      const result = await response.json();

      if (response.ok && result.success) {
        contactForm.style.display = 'none';
        contactFormStatus.textContent = 'お問い合わせありがとうございます。担当者より改めてご連絡いたします。';
        contactFormStatus.classList.add('contact-form__status--success');
        contactFormStatus.hidden = false;

        if (typeof fbq === 'function') {
          fbq('track', 'Lead');
        }
      } else {
        throw new Error(result.message || '送信に失敗しました');
      }
    } catch (err) {
      contactFormStatus.textContent = '送信に失敗しました。お手数ですが、下記のメールアドレスより直接ご連絡ください。';
      contactFormStatus.classList.add('contact-form__status--error');
      contactFormStatus.hidden = false;
      submitBtn.disabled = false;
    }
  });
}

// 数字のカウントアップアニメーション（「3秒」「40万円」）
const counters = document.querySelectorAll('[data-count-to]');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (counters.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
  const animateCount = (el) => {
    const target = parseInt(el.dataset.countTo, 10);
    const duration = 1200;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target;
      }
    };

    requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  counters.forEach((el) => counterObserver.observe(el));
}
