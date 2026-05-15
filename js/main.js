let appData = null;
let bgAudio = null;
let musicPlaying = false;

document.addEventListener('DOMContentLoaded', () => {
  const embeddedEl = document.getElementById('embedded-data');
  if (embeddedEl) {
    try {
      const embeddedData = JSON.parse(embeddedEl.textContent);
      appData = mergeWithDefaults(embeddedData);
    } catch {
      appData = loadData();
    }
  } else {
    appData = loadData();
  }
  initPage();
  initMusic();
});

function initPage() {
  generateStars();
  renderHero();
  renderStats();
  renderGallery();
  renderProjects();
  renderAbout();
  renderContact();
  initLightbox();
  initSmoothScroll();
  initMenuActiveState();
}

function generateStars() {
  const container = document.getElementById('starsBg');
  const count = window.innerWidth < 768 ? 50 : 100;
  
  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    star.style.animationDelay = Math.random() * 3 + 's';
    star.style.animationDuration = (2 + Math.random() * 3) + 's';
    container.appendChild(star);
  }
}

function renderHero() {
  const cat = appData.cat;
  const avatarEl = document.getElementById('heroAvatar');
  
  if (cat.avatar) {
    const img = document.createElement('img');
    img.src = cat.avatar;
    img.alt = cat.name;
    img.className = 'hero-avatar';
    img.id = 'heroAvatar';
    avatarEl.replaceWith(img);
  } else {
    avatarEl.textContent = '🐱';
  }

  document.getElementById('heroTitle').textContent = cat.name || 'Mi Gatito';
  document.getElementById('heroSubtitle').textContent = cat.title || 'El Rey de la Casa';
  document.getElementById('footerName').textContent = cat.name || 'Mi Gatito';
}

function renderStats() {
  const grid = document.getElementById('statsGrid');
  grid.innerHTML = '';

  const stats = appData.stats || [];
  
  if (stats.length === 0) {
    grid.innerHTML = '<p class="text-muted" style="font-size: 9px; grid-column: 1/-1; text-align: center;">No hay estadisticas configuradas.</p>';
    return;
  }

  stats.forEach((stat, i) => {
    const card = document.createElement('div');
    card.className = 'stat-card';
    card.style.animationDelay = (i * 0.1) + 's';
    card.innerHTML = `
      <span class="stat-icon">${stat.icon || '🐾'}</span>
      <div class="stat-value">${stat.value}</div>
      <div class="stat-label">${stat.label}</div>
    `;
    grid.appendChild(card);
  });
}

function renderGallery() {
  const grid = document.getElementById('galleryGrid');
  grid.innerHTML = '';

  const gallery = appData.gallery || [];
  
  if (gallery.length === 0) {
    grid.innerHTML = '<p class="text-muted" style="font-size: 9px; grid-column: 1/-1; text-align: center; padding: 40px;">No hay fotos en la galeria todavia.</p>';
    return;
  }

  gallery.forEach((item, i) => {
    const div = document.createElement('div');
    div.className = 'gallery-item';
    div.style.animationDelay = (i * 0.05) + 's';
    div.innerHTML = `
      <img src="${item.src}" alt="${item.title}" data-full="${item.src}">
      <div class="gallery-item-overlay">
        <div class="gallery-item-title">${item.title}</div>
        <div class="gallery-item-date">${item.date || ''}</div>
      </div>
    `;
    div.addEventListener('click', () => openLightbox(item.src));
    grid.appendChild(div);
  });
}

function renderProjects() {
  const grid = document.getElementById('projectsGrid');
  grid.innerHTML = '';

  const projects = appData.projects || [];
  
  if (projects.length === 0) {
    grid.innerHTML = '<p class="text-muted" style="font-size: 9px; grid-column: 1/-1; text-align: center; padding: 40px;">No hay aventuras todavia.</p>';
    return;
  }

  projects.forEach((project, i) => {
    const card = document.createElement('div');
    card.className = 'project-card';
    
    const mainImage = project.images && project.images.length > 0 ? project.images[0].src : '';
    const imageHtml = mainImage 
      ? `<img src="${mainImage}" alt="${project.title}" class="project-card-image">`
      : `<div class="project-card-image" style="background: var(--pixel-bg-tertiary); display: flex; align-items: center; justify-content: center; font-size: 48px;">🎮</div>`;

    const tagsHtml = project.tags && project.tags.length > 0
      ? `<div class="project-card-tags">${project.tags.map(t => `<span class="project-card-tag">${t}</span>`).join('')}</div>`
      : '';

    card.innerHTML = `
      ${imageHtml}
      <div class="project-card-content">
        <h3 class="project-card-title">${project.title}</h3>
        <p class="project-card-desc">${project.description || ''}</p>
        ${tagsHtml}
      </div>
    `;

    if (project.images && project.images.length > 1) {
      card.addEventListener('click', () => openProjectModal(project));
    } else if (mainImage) {
      card.addEventListener('click', () => openLightbox(mainImage));
    }

    grid.appendChild(card);
  });
}

function renderAbout() {
  const container = document.getElementById('aboutContent');
  const cat = appData.cat;
  const about = appData.about || {};

  const avatarHtml = cat.avatar
    ? `<img src="${cat.avatar}" alt="${cat.name}" class="about-avatar">`
    : `<div class="about-avatar" style="display: flex; align-items: center; justify-content: center; font-size: 100px; background: var(--pixel-bg-secondary);">🐱</div>`;

  const detailsHtml = `
    ${cat.breed ? `
      <div class="about-detail-item">
        <div class="about-detail-label">Raza</div>
        <div class="about-detail-value">${cat.breed}</div>
      </div>
    ` : ''}
    ${cat.age ? `
      <div class="about-detail-item">
        <div class="about-detail-label">Edad</div>
        <div class="about-detail-value">${cat.age}</div>
      </div>
    ` : ''}
    ${cat.birthday ? `
      <div class="about-detail-item">
        <div class="about-detail-label">Cumpleanos</div>
        <div class="about-detail-value">${cat.birthday}</div>
      </div>
    ` : ''}
    ${cat.favoriteFood ? `
      <div class="about-detail-item">
        <div class="about-detail-label">Comida Favorita</div>
        <div class="about-detail-value">${cat.favoriteFood}</div>
      </div>
    ` : ''}
    ${cat.favoriteToy ? `
      <div class="about-detail-item">
        <div class="about-detail-label">Juguete Favorito</div>
        <div class="about-detail-value">${cat.favoriteToy}</div>
      </div>
    ` : ''}
    ${cat.funFact ? `
      <div class="about-detail-item">
        <div class="about-detail-label">Dato Curioso</div>
        <div class="about-detail-value">${cat.funFact}</div>
      </div>
    ` : ''}
  `;

  const softwareHtml = about.software && about.software.length > 0
    ? `
      <div class="about-software">
        <h4>🛠 Habilidades</h4>
        <div class="software-list">
          ${about.software.map(s => `<span class="software-tag">${s}</span>`).join('')}
        </div>
      </div>
    `
    : '';

  const availableHtml = about.availableFor && about.availableFor.length > 0
    ? `
      <div class="about-available">
        <h4>✅ Disponible para</h4>
        <div class="available-list">
          ${about.availableFor.map(a => `<span class="available-tag">${a}</span>`).join('')}
        </div>
      </div>
    `
    : '';

  const learningHtml = about.currentlyLearning
    ? `
      <div class="mt-20">
        <h4 style="font-size: 10px; color: var(--pixel-accent); margin-bottom: 8px;">📚 Aprendiendo</h4>
        <p style="font-size: 9px; color: var(--pixel-text);">${about.currentlyLearning}</p>
      </div>
    `
    : '';

  const processHtml = about.process
    ? `
      <div class="mt-20">
        <h4 style="font-size: 10px; color: var(--pixel-accent); margin-bottom: 8px;">🔄 Rutina Diaria</h4>
        <p style="font-size: 9px; color: var(--pixel-text); line-height: 2;">${about.process}</p>
      </div>
    `
    : '';

  container.innerHTML = `
    ${avatarHtml}
    <div class="about-info">
      <h3 class="about-name">${cat.name || 'Mi Gatito'}</h3>
      <p class="about-title">${cat.title || ''}</p>
      ${about.bio ? `<p class="about-bio">${about.bio}</p>` : ''}
      <div class="about-details">
        ${detailsHtml}
      </div>
      ${softwareHtml}
      ${processHtml}
      ${learningHtml}
      ${availableHtml}
    </div>
  `;
}

function renderContact() {
  const container = document.getElementById('contactContent');
  const social = appData.social || {};
  const cat = appData.cat;

  const statusClass = cat.status === 'available' ? 'open' : 'closed';
  const statusText = cat.status === 'available' ? 'DISPONIBLE' : cat.status === 'busy' ? 'OCUPADO' : 'CERRADO';

  let contactItemsHtml = '';
  
  if (social.email) {
    contactItemsHtml += `
      <div class="contact-item">
        <span class="contact-item-icon">📧</span>
        <div class="contact-item-content">
          <div class="contact-item-label">Email</div>
          <div class="contact-item-value"><a href="mailto:${social.email}">${social.email}</a></div>
        </div>
      </div>
    `;
  }

  if (social.instagram) {
    contactItemsHtml += `
      <div class="contact-item">
        <span class="contact-item-icon">📷</span>
        <div class="contact-item-content">
          <div class="contact-item-label">Instagram</div>
          <div class="contact-item-value"><a href="https://instagram.com/${social.instagram.replace('@', '')}" target="_blank">${social.instagram}</a></div>
        </div>
      </div>
    `;
  }

  if (social.artstation) {
    contactItemsHtml += `
      <div class="contact-item">
        <span class="contact-item-icon">🎨</span>
        <div class="contact-item-content">
          <div class="contact-item-label">ArtStation</div>
          <div class="contact-item-value"><a href="https://${social.artstation}" target="_blank">${social.artstation}</a></div>
        </div>
      </div>
    `;
  }

  if (social.discord) {
    contactItemsHtml += `
      <div class="contact-item">
        <span class="contact-item-icon">💬</span>
        <div class="contact-item-content">
          <div class="contact-item-label">Discord</div>
          <div class="contact-item-value"><a href="https://${social.discord}" target="_blank">${social.discord}</a></div>
        </div>
      </div>
    `;
  }

  if (!contactItemsHtml) {
    contactItemsHtml = `
      <div class="contact-item">
        <span class="contact-item-icon">🐾</span>
        <div class="contact-item-content">
          <div class="contact-item-label">Info</div>
          <div class="contact-item-value">No hay contactos configurados todavia.</div>
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="contact-info-card">
      <h3>📬 Informacion de Contacto</h3>
      ${contactItemsHtml}
      <div class="commission-status">
        <div class="commission-status-badge ${statusClass}">${statusText}</div>
        ${cat.commissionNote ? `<p class="commission-status-note">${cat.commissionNote}</p>` : ''}
      </div>
    </div>
    <div class="contact-info-card">
      <h3>🌐 Redes Sociales</h3>
      <div class="social-links">
        ${social.instagram ? `
          <a href="https://instagram.com/${social.instagram.replace('@', '')}" target="_blank" class="social-link">
            📷 Instagram
          </a>
        ` : ''}
        ${social.artstation ? `
          <a href="https://${social.artstation}" target="_blank" class="social-link">
            🎨 ArtStation
          </a>
        ` : ''}
        ${social.discord ? `
          <a href="https://${social.discord}" target="_blank" class="social-link">
            💬 Discord
          </a>
        ` : ''}
        ${social.email ? `
          <a href="mailto:${social.email}" class="social-link">
            📧 Email
          </a>
        ` : ''}
      </div>
      ${cat.personality ? `
        <div class="mt-30">
          <h4 style="font-size: 10px; color: var(--pixel-accent); margin-bottom: 12px;">💭 Personalidad</h4>
          <p style="font-size: 9px; color: var(--pixel-text); line-height: 2;">${cat.personality}</p>
        </div>
      ` : ''}
    </div>
  `;
}

function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const closeBtn = document.getElementById('lightboxClose');
  const img = document.getElementById('lightboxImg');

  closeBtn.addEventListener('click', () => {
    lightbox.classList.remove('active');
  });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      lightbox.classList.remove('active');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      lightbox.classList.remove('active');
    }
  });
}

function openLightbox(src) {
  const lightbox = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  img.src = src;
  lightbox.classList.add('active');
}

function openProjectModal(project) {
  const lightbox = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  
  if (project.images && project.images.length > 0) {
    img.src = project.images[0].src;
    lightbox.classList.add('active');
  }
}

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

function initMenuActiveState() {
  const sections = document.querySelectorAll('.content-section');
  const menuItems = document.querySelectorAll('.menu-item');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        menuItems.forEach(item => {
          item.classList.remove('active');
          if (item.dataset.nav === id) {
            item.classList.add('active');
          }
        });
      }
    });
  }, { threshold: 0.3, rootMargin: '-20% 0px -60% 0px' });

  sections.forEach(section => observer.observe(section));
}

function initMusic() {
  const music = appData.music || {};
  if (!music.src || !music.enabled) {
    const player = document.getElementById('musicPlayer');
    if (player) player.style.display = 'none';
    return;
  }

  bgAudio = new Audio(music.src);
  bgAudio.loop = true;
  bgAudio.volume = music.volume || 0.3;

  const toggleBtn = document.getElementById('musicToggle');
  const volumeSlider = document.getElementById('musicVolume');

  if (volumeSlider) {
    volumeSlider.value = (music.volume || 0.3) * 100;
    volumeSlider.addEventListener('input', (e) => {
      if (bgAudio) {
        bgAudio.volume = e.target.value / 100;
      }
    });
  }

  bgAudio.play().then(() => {
    musicPlaying = true;
    if (toggleBtn) toggleBtn.textContent = '🔊';
  }).catch(() => {
    musicPlaying = false;
    if (toggleBtn) toggleBtn.textContent = '🔇';
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      if (musicPlaying) {
        bgAudio.pause();
        toggleBtn.textContent = '🔇';
        musicPlaying = false;
      } else {
        bgAudio.play().catch(() => {});
        toggleBtn.textContent = '🔊';
        musicPlaying = true;
      }
    });
  }
}
