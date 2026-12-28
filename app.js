document.addEventListener('DOMContentLoaded', () => {
  // Footer year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Hero Photo / System Flow switcher
  const visualTabs = document.querySelectorAll('.visual-tab');
  const heroPhotoPanel = document.getElementById('hero-photo-panel');
  const heroDiagramPanel = document.getElementById('hero-diagram-panel');

  visualTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.dataset.visual;
      visualTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      if (heroPhotoPanel && heroDiagramPanel) {
        const showPhoto = mode === 'photo';
        heroPhotoPanel.toggleAttribute('hidden', !showPhoto);
        heroDiagramPanel.toggleAttribute('hidden', showPhoto);
      }
    });
  });

  // Mobile navigation toggle
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileDrawer.hidden = isOpen;
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  // Equipment category filter
  const filterButtons = document.querySelectorAll('.filter-btn');
  const equipCards = document.querySelectorAll('.equip-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      equipCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.hidden = !match;
      });
    });
  });

  // Equipment "Inquire" buttons scroll to quote form & check item
  const quoteSection = document.getElementById('contact');
  const equipmentCheckboxes = document.querySelectorAll('#quote-equipment-checks input[type="checkbox"]');
  const notesField = document.getElementById('customer-notes');

  document.querySelectorAll('.quote-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = btn.dataset.product;
      equipmentCheckboxes.forEach((cb) => {
        if (cb.value === product) {
          cb.checked = true;
        }
      });
      if (notesField && !notesField.value.trim()) {
        notesField.value = `Requesting pricing and availability for ${product}.`;
      }
      quoteSection?.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('customer-name')?.focus({ preventScroll: true });
    });
  });

  // Interactive Solar System Estimator
  const presetButtons = document.querySelectorAll('.preset-btn');
  const applianceInputs = document.querySelectorAll('#appliance-controls input[type="checkbox"]');
  const backupSlider = document.getElementById('backup-hours');
  const backupReadout = document.getElementById('backup-hours-readout');

  const recBadge = document.getElementById('rec-badge');
  const recPeakLoad = document.getElementById('rec-peak-load');
  const recDailyKwh = document.getElementById('rec-daily-kwh');
  const recPanels = document.getElementById('rec-panels');
  const recInverter = document.getElementById('rec-inverter');
  const recController = document.getElementById('rec-controller');
  const recStorage = document.getElementById('rec-storage');
  const recStreetRow = document.getElementById('rec-street-row');
  const recStreet = document.getElementById('rec-street');
  const applyEstimateBtn = document.getElementById('apply-estimate-btn');

  let activePreset = 'starter';

  const PRESET_CONFIG = {
    starter: {
      checks: [true, true, true, false, false, false],
      hours: 10,
      badge: 'Shop / 1-Bed Home'
    },
    family: {
      checks: [true, true, true, true, false, false],
      hours: 12,
      badge: '3-Bed Residence'
    },
    duplex: {
      checks: [true, true, true, true, true, true],
      hours: 12,
      badge: 'Duplex & Office'
    },
    street: {
      checks: [true, false, false, false, false, false],
      hours: 12,
      badge: 'Estate Street Lighting'
    }
  };

  function calculateRecommendation() {
    if (activePreset === 'street') {
      const hours = Number(backupSlider?.value || 12);
      if (backupReadout) backupReadout.textContent = `${hours} Hours`;
      recBadge.textContent = 'Municipal / Estate Lighting';
      recPeakLoad.textContent = '1,000 W (10 Poles)';
      recDailyKwh.textContent = `${((1000 * hours) / 1000).toFixed(1)} kWh`;
      recPanels.textContent = 'Integrated Mono Panels on Each Light Unit';
      recInverter.textContent = 'Not Required (DC All-in-One Architecture)';
      recController.textContent = 'Built-in Smart MPPT + Radar Motion Dimming';
      recStorage.textContent = 'Integrated High-Temp LiFePO4 Battery Packs';
      recStreetRow.hidden = false;
      recStreet.textContent = '10 × 100W IP65 Solar Street Lights (25–30m Pole Spacing)';
      return;
    }

    recStreetRow.hidden = true;
    let totalWatts = 0;
    applianceInputs.forEach((input) => {
      if (input.checked) {
        totalWatts += Number(input.dataset.watts || 0);
      }
    });

    if (totalWatts === 0) totalWatts = 150;
    const hours = Number(backupSlider?.value || 10);
    if (backupReadout) backupReadout.textContent = `${hours} Hours`;

    const dailyKwh = (totalWatts * hours) / 1000;
    recBadge.textContent = PRESET_CONFIG[activePreset]?.badge || 'Custom Load';
    recPeakLoad.textContent = `${totalWatts.toLocaleString()} W`;
    recDailyKwh.textContent = `${dailyKwh.toFixed(1)} kWh`;

    // Sizing tiers
    if (totalWatts <= 600 && dailyKwh <= 6) {
      recPanels.textContent = '4 × 450W Monocrystalline Panels (1.8 kWp)';
      recInverter.textContent = '2.5 kVA / 24V Pure Sine Wave Hybrid Inverter';
      recController.textContent = '60A MPPT Solar Charger Controller';
      recStorage.textContent = '5.12 kWh LiFePO4 (or 2 × 220Ah Tubular)';
    } else if (totalWatts <= 1200 && dailyKwh <= 12) {
      recPanels.textContent = '6 × 550W Monocrystalline Panels (3.3 kWp)';
      recInverter.textContent = '3.5 kVA – 5 kVA / 24V–48V Hybrid Inverter';
      recController.textContent = '80A MPPT Solar Charger Controller';
      recStorage.textContent = '10.24 kWh LiFePO4 (or 4 × 220Ah Tubular)';
    } else if (totalWatts <= 2000 && dailyKwh <= 22) {
      recPanels.textContent = '10 × 550W Monocrystalline Panels (5.5 kWp)';
      recInverter.textContent = '5 kVA – 7.5 kVA / 48V Hybrid Solar Inverter';
      recController.textContent = '100A MPPT Solar Charger Controller';
      recStorage.textContent = '15.36 kWh LiFePO4 Wall/Rack Storage Bank';
    } else {
      recPanels.textContent = '14 × 580W Bifacial Solar Panels (8.1 kWp)';
      recInverter.textContent = '10 kVA – 15 kVA / 48V Three-Phase or Split Hybrid';
      recController.textContent = 'Dual 80A–100A MPPT Charge Controllers';
      recStorage.textContent = '20.48 kWh+ Modular LiFePO4 Battery Stack';
    }
  }

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      presetButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activePreset = btn.dataset.preset || 'starter';
      const cfg = PRESET_CONFIG[activePreset];
      if (cfg) {
        applianceInputs.forEach((input, idx) => {
          input.checked = Boolean(cfg.checks[idx]);
        });
        if (backupSlider) backupSlider.value = String(cfg.hours);
      }
      calculateRecommendation();
    });
  });

  applianceInputs.forEach((input) => {
    input.addEventListener('change', () => {
      if (activePreset === 'street') activePreset = 'family';
      calculateRecommendation();
    });
  });

  backupSlider?.addEventListener('input', calculateRecommendation);
  calculateRecommendation();

  // Apply estimator spec into quote form
  applyEstimateBtn?.addEventListener('click', () => {
    const summaryLines = [
      `Estimated System Spec (${recBadge.textContent}):`,
      `- Peak Load: ${recPeakLoad.textContent} | Daily Target: ${recDailyKwh.textContent}`,
      `- Solar Panels: ${recPanels.textContent}`,
      `- Solar Inverter: ${recInverter.textContent}`,
      `- Charge Controller: ${recController.textContent}`,
      `- Storage System: ${recStorage.textContent}`
    ];
    if (!recStreetRow.hidden) {
      summaryLines.push(`- Solar Street Light: ${recStreet.textContent}`);
    }

    if (notesField) {
      notesField.value = summaryLines.join('\n');
    }

    equipmentCheckboxes.forEach((cb) => {
      if (activePreset === 'street') {
        cb.checked = cb.value === 'Solar Street Light';
      } else {
        cb.checked = cb.value !== 'Solar Street Light';
      }
    });

    quoteSection?.scrollIntoView({ behavior: 'smooth' });
    document.getElementById('customer-name')?.focus({ preventScroll: true });
  });

  // Copy chips for contact details
  document.querySelectorAll('.copy-chip').forEach((chip) => {
    chip.addEventListener('click', async () => {
      const text = chip.dataset.copy;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        const original = chip.textContent;
        chip.textContent = 'Copied';
        setTimeout(() => {
          chip.textContent = original;
        }, 1600);
      } catch {
        chip.textContent = text;
      }
    });
  });

  // Quote Form handling (mailto + copy summary)
  const quoteForm = document.getElementById('quote-form');
  const formFeedback = document.getElementById('form-feedback');
  const copyQuoteBtn = document.getElementById('copy-quote-btn');

  function buildInquiryBody() {
    const name = document.getElementById('customer-name')?.value.trim() || '';
    const phone = document.getElementById('customer-phone')?.value.trim() || '';
    const email = document.getElementById('customer-email')?.value.trim() || '';
    const location = document.getElementById('customer-location')?.value.trim() || '';
    const notes = notesField?.value.trim() || '';

    const selectedEquipment = Array.from(equipmentCheckboxes)
      .filter((cb) => cb.checked)
      .map((cb) => cb.value);

    return {
      name,
      phone,
      email,
      location,
      selectedEquipment,
      notes,
      text: [
        'Hello Increase Golden Standard Limited,',
        '',
        `Name / Business: ${name}`,
        `Phone: ${phone}`,
        email ? `Email: ${email}` : null,
        location ? `Location: ${location}` : null,
        `Equipment Needed: ${selectedEquipment.length ? selectedEquipment.join(', ') : 'General Solar Consultation'}`,
        '',
        'Project Details:',
        notes || 'Please share pricing and availability.'
      ]
        .filter((line) => line !== null)
        .join('\n')
    };
  }

  function showFeedback(message, isError = false) {
    if (!formFeedback) return;
    formFeedback.hidden = false;
    formFeedback.textContent = message;
    formFeedback.classList.toggle('is-error', isError);
  }

  quoteForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = buildInquiryBody();
    if (!data.name || !data.phone) {
      showFeedback('Please enter your name and phone number so IGSL sales can reach you.', true);
      return;
    }

    const subject = encodeURIComponent(`Solar Equipment Quote Request - ${data.name}`);
    const body = encodeURIComponent(data.text);
    window.location.href = `mailto:sales@igsl.com?subject=${subject}&body=${body}`;
    showFeedback(
      'Your email draft to sales@igsl.com has been prepared. You can also call 09077036223 or copy the summary below.'
    );
  });

  copyQuoteBtn?.addEventListener('click', async () => {
    const data = buildInquiryBody();
    if (!data.name && !data.notes) {
      showFeedback('Add your name or project details first to copy an inquiry summary.', true);
      return;
    }
    try {
      await navigator.clipboard.writeText(data.text);
      showFeedback('Inquiry summary copied! Paste it into WhatsApp (09077036223) or email sales@igsl.com.');
    } catch {
      showFeedback('Copy unavailable in this browser context. Please use "Prepare Email to sales@igsl.com".', true);
    }
  });
});
