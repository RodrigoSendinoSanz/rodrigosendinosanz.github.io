/* =========================================================
   CONTACT — EmailJS + Asciify buttonLoading
   ========================================================= */

import { buttonLoading } from 'asciify-engine/components';

export function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('contactSubmit');
  const submitLabel = submitBtn?.querySelector('.btn-label');

  if (typeof window.emailjs !== 'undefined') {
    window.emailjs.init('sGHxLLa2XymtSJ7b5');
  }

  const btnCtrl = submitBtn
    ? buttonLoading(submitBtn, {
        label: submitLabel || submitBtn,
      })
    : null;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (typeof window.emailjs === 'undefined') {
      btnCtrl?.fail('Error de servicio');
      return;
    }

    const serviceID = 'service_sf7itqg';
    const templateID = 'template_q7dasgc';

    form.dataset.state = 'sending';
    btnCtrl?.start('Enviando...');
    if (submitBtn) submitBtn.disabled = true;

    try {
      await window.emailjs.sendForm(serviceID, templateID, form);
      form.dataset.state = 'success';
      btnCtrl?.succeed('Enviado');
      form.reset();

      if (typeof window.Swal !== 'undefined') {
        window.Swal.fire({
          title: 'Correo enviado',
          text: 'Se ha enviado el correo',
          icon: 'success',
        });
      }

      window.setTimeout(() => {
        btnCtrl?.reset('Enviar mensaje');
        form.dataset.state = 'idle';
        if (submitBtn) submitBtn.disabled = false;
      }, 3200);
    } catch {
      form.dataset.state = 'error';
      btnCtrl?.fail('Reintentar');
      if (submitBtn) submitBtn.disabled = false;

      if (typeof window.Swal !== 'undefined') {
        window.Swal.fire({
          title: 'Error',
          text: 'No se ha podido enviar el correo',
          icon: 'error',
        });
      }
    }
  });
}
