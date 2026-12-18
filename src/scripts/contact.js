/* =========================================================
   CONTACT — EmailJS + Asciify buttonLoading & statusOrb
   ========================================================= */

import { buttonLoading, statusOrb } from 'asciify-engine/components';

export function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('contactSubmit');
  const submitLabel = submitBtn?.querySelector('.btn-label');
  const orbSlot = document.getElementById('contactStatusOrb');
  const statusRegion = document.getElementById('contactStatusText');

  if (typeof window.emailjs !== 'undefined') {
    window.emailjs.init('sGHxLLa2XymtSJ7b5');
  }

  const orb = orbSlot
    ? statusOrb(orbSlot, { ring: true, look: { cellSize: 3 } })
    : null;
  const btnCtrl = submitBtn
    ? buttonLoading(submitBtn, {
        label: submitLabel || submitBtn,
        announce: statusRegion || undefined,
      })
    : null;

  const setStatus = (state, message) => {
    form.dataset.state = state;
    if (statusRegion) {
      statusRegion.textContent = message;
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (typeof window.emailjs === 'undefined') {
      setStatus('error', 'El servicio de correo no está disponible en este momento.');
      orb?.error();
      btnCtrl?.fail('Error de servicio');
      return;
    }

    const serviceID = 'service_sf7itqg';
    const templateID = 'template_q7dasgc';

    setStatus('sending', 'Enviando mensaje...');
    orb?.loading();
    btnCtrl?.start('Enviando...');
    if (submitBtn) submitBtn.disabled = true;

    try {
      await window.emailjs.sendForm(serviceID, templateID, form);
      setStatus('success', 'Mensaje enviado correctamente. Te responderé pronto.');
      orb?.success();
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
        orb?.idle();
        setStatus('idle', '');
        if (submitBtn) submitBtn.disabled = false;
      }, 3200);
    } catch {
      setStatus('error', 'No se ha podido enviar el correo. Inténtalo de nuevo.');
      orb?.error();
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
