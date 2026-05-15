let appData = loadData();
let tempSoftwareTags = [...(appData.about.software || [])];
let editingProjectId = null;
let imageCounter = 0;

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initProfileSection();
  initGallerySection();
  initProjectsSection();
  initStatsSection();
  initAboutSection();
  initSocialSection();
  initMusicSection();
  initSettingsSection();
  initMobileMenu();
  loadAllData();
  countExistingImages();
});

function countExistingImages() {
  const allImages = [];
  if (appData.cat.avatar) allImages.push(appData.cat.avatar);
  appData.gallery.forEach(item => { if (item.src) allImages.push(item.src); });
  appData.projects.forEach(p => { if (p.images) p.images.forEach(img => { if (img.src) allImages.push(img.src); }); });
  imageCounter = allImages.length;
}

function initNavigation() {
  const navLinks = document.querySelectorAll('.admin-nav-link');
  const sectionTitle = document.getElementById('sectionTitle');
  const titles = {
    'cat-profile': 'Perfil del Gato',
    'gallery': 'Galeria',
    'projects': 'Proyectos',
    'stats': 'Estadisticas',
    'about': 'Acerca de',
    'social': 'Redes Sociales',
    'music': 'Musica',
    'settings': 'Ajustes'
  };

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const section = link.dataset.section;
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
      document.getElementById(`section-${section}`).classList.add('active');
      sectionTitle.textContent = titles[section] || 'Admin Panel';
      closeMobileMenu();
    });
  });
}

function initMobileMenu() {
  const toggle = document.getElementById('mobileToggle');
  const sidebar = document.getElementById('adminSidebar');
  const overlay = document.getElementById('adminOverlay');
  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('open');
  });
  overlay.addEventListener('click', closeMobileMenu);
}

function closeMobileMenu() {
  document.getElementById('adminSidebar').classList.remove('open');
  document.getElementById('adminOverlay').classList.remove('open');
}

function showToast(message, isError = false) {
  const existing = document.querySelector('.admin-toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = `admin-toast${isError ? ' error' : ''}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function base64ToBlob(base64) {
  const parts = base64.split(';base64,');
  const contentType = parts[0].split(':')[1];
  const raw = window.atob(parts[1]);
  const rawLength = raw.length;
  const uInt8Array = new Uint8Array(rawLength);
  for (let i = 0; i < rawLength; ++i) {
    uInt8Array[i] = raw.charCodeAt(i);
  }
  return new Blob([uInt8Array], { type: contentType });
}

function convertToJpgBase64(base64) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.src = base64;
  });
}

async function downloadProjectZip() {
  const zip = new JSZip();
  const assetsFolder = zip.folder('assets');
  const imageMap = new Map();
  let idx = 0;

  const allImageSources = [];
  if (appData.cat.avatar) allImageSources.push({ key: 'cat.avatar', src: appData.cat.avatar });
  appData.gallery.forEach((item, i) => { if (item.src) allImageSources.push({ key: `gallery.${i}.src`, src: item.src }); });
  appData.projects.forEach((proj, pi) => {
    if (proj.images) {
      proj.images.forEach((img, ii) => {
        if (img.src) allImageSources.push({ key: `projects.${pi}.images.${ii}.src`, src: img.src });
      });
    }
  });

  for (const item of allImageSources) {
    if (!item.src || !item.src.startsWith('data:')) continue;
    if (imageMap.has(item.src)) continue;
    idx++;
    const filename = `img_${String(idx).padStart(3, '0')}.jpg`;
    const jpgBase64 = await convertToJpgBase64(item.src);
    const blob = base64ToBlob(jpgBase64);
    assetsFolder.file(filename, blob);
    imageMap.set(item.src, `assets/${filename}`);
  }

  const dataForIndex = JSON.parse(JSON.stringify(appData));
  if (dataForIndex.cat.avatar && imageMap.has(dataForIndex.cat.avatar)) {
    dataForIndex.cat.avatar = imageMap.get(dataForIndex.cat.avatar);
  }
  dataForIndex.gallery = dataForIndex.gallery.map(item => {
    if (item.src && imageMap.has(item.src)) {
      return { ...item, src: imageMap.get(item.src) };
    }
    return item;
  });
  dataForIndex.projects = dataForIndex.projects.map(proj => {
    if (proj.images) {
      return {
        ...proj,
        images: proj.images.map(img => {
          if (img.src && imageMap.has(img.src)) {
            return { ...img, src: imageMap.get(img.src) };
          }
          return img;
        })
      };
    }
    return proj;
  });

  if (dataForIndex.music && dataForIndex.music.src && dataForIndex.music.src.startsWith('data:')) {
    const musicParts = dataForIndex.music.src.split(';base64,');
    const musicExt = musicParts[0].split('/')[1] || 'mp3';
    const musicBlob = base64ToBlob(dataForIndex.music.src);
    assetsFolder.file(`music.${musicExt}`, musicBlob);
    dataForIndex.music.src = `assets/music.${musicExt}`;
  }

  const dataJSON = JSON.stringify(dataForIndex).replace(/</g, '\\u003c');

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mi Gatito - Portfolio</title>
  <link rel="stylesheet" href="css/pixel.css">
  <link rel="stylesheet" href="css/main.css">
</head>
<body>
  <script id="embedded-data" type="application/json">${dataJSON}<\/script>
  <div class="main-container">
    <div class="stars-bg" id="starsBg"></div>

    <section class="hero-section" id="hero">
      <div class="hero-avatar-container">
        <div class="hero-avatar-placeholder" id="heroAvatar">
          🐱
        </div>
      </div>
      <h1 class="hero-title" id="heroTitle">Mi Gatito</h1>
      <p class="hero-subtitle" id="heroSubtitle">El Rey de la Casa</p>

      <nav class="main-menu" id="mainMenu">
        <a href="#stats" class="menu-item" data-nav="stats">
          Stats
          <small>Ver estadisticas</small>
        </a>
        <a href="#gallery" class="menu-item" data-nav="gallery">
          Galeria
          <small>Fotos y momentos</small>
        </a>
        <a href="#projects" class="menu-item" data-nav="projects">
          Aventuras
          <small>Proyectos y travesuras</small>
        </a>
        <a href="#about" class="menu-item" data-nav="about">
          Sobre Mi
          <small>Conoceme mejor</small>
        </a>
        <a href="#contact" class="menu-item" data-nav="contact">
          Contacto
          <small>Hablemos!</small>
        </a>
      </nav>

      <div class="hero-scroll-indicator">SCROLL</div>
    </section>

    <div class="pixel-divider-section"></div>

    <section class="content-section" id="stats">
      <div class="section-header">
        <h2 class="section-title">📊 Stats</h2>
        <p class="section-subtitle">Numeros importantes</p>
      </div>
      <div class="stats-section" id="statsGrid"></div>
    </section>

    <div class="pixel-divider-section"></div>

    <section class="content-section" id="gallery">
      <div class="section-header">
        <h2 class="section-title">📸 Galeria</h2>
        <p class="section-subtitle">Los mejores momentos</p>
      </div>
      <div class="gallery-grid" id="galleryGrid"></div>
    </section>

    <div class="pixel-divider-section"></div>

    <section class="content-section" id="projects">
      <div class="section-header">
        <h2 class="section-title">🎮 Aventuras</h2>
        <p class="section-subtitle">Proyectos y travesuras</p>
      </div>
      <div class="projects-grid" id="projectsGrid"></div>
    </section>

    <div class="pixel-divider-section"></div>

    <section class="content-section" id="about">
      <div class="section-header">
        <h2 class="section-title">📝 Sobre Mi</h2>
        <p class="section-subtitle">Conoce mi historia</p>
      </div>
      <div class="about-content" id="aboutContent"></div>
    </section>

    <div class="pixel-divider-section"></div>

    <section class="content-section" id="contact">
      <div class="section-header">
        <h2 class="section-title">💌 Contacto</h2>
        <p class="section-subtitle">Hablemos!</p>
      </div>
      <div class="contact-content" id="contactContent"></div>
    </section>

    <footer class="footer">
      <p class="footer-text">
        Hecho con <span>♥</span> por <span id="footerName">Mi Gatito</span> | 
        <a href="admin.html" style="color: var(--pixel-text-muted); text-decoration: none;">Admin</a>
      </p>
    </footer>
  </div>

  <div class="lightbox" id="lightbox">
    <button class="lightbox-close" id="lightboxClose">X</button>
    <img src="" alt="" id="lightboxImg">
  </div>

  <div class="music-player" id="musicPlayer">
    <button class="music-toggle" id="musicToggle" title="Play/Pause">🔇</button>
    <input type="range" class="music-volume" id="musicVolume" min="0" max="100" value="30" title="Volumen">
  </div>

  <script src="js/data.js"><\/script>
  <script src="js/main.js"><\/script>
</body>
</html>`;

  zip.file('index.html', html);

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'cat-portfolio.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function loadAllData() {
  loadProfileData();
  loadGalleryData();
  loadProjectsData();
  loadStatsData();
  loadAboutData();
  loadSocialData();
  loadMusicData();
}

function loadProfileData() {
  const cat = appData.cat;
  document.getElementById('catName').value = cat.name || '';
  document.getElementById('catTitle').value = cat.title || '';
  document.getElementById('catBreed').value = cat.breed || '';
  document.getElementById('catAge').value = cat.age || '';
  document.getElementById('catBirthday').value = cat.birthday || '';
  document.getElementById('catFood').value = cat.favoriteFood || '';
  document.getElementById('catToy').value = cat.favoriteToy || '';
  document.getElementById('catPersonality').value = cat.personality || '';
  document.getElementById('catFunFact').value = cat.funFact || '';
  document.getElementById('catStatus').value = cat.status || 'available';
  document.getElementById('catCommissionNote').value = cat.commissionNote || '';

  if (cat.avatar) {
    const upload = document.getElementById('avatarUpload');
    upload.classList.add('has-image');
    upload.innerHTML = `<img src="${cat.avatar}" alt="Avatar">`;
  }
}

function initProfileSection() {
  const upload = document.getElementById('avatarUpload');
  const input = document.getElementById('avatarInput');

  upload.addEventListener('click', () => input.click());

  input.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const base64 = await compressImage(file, 400, 0.8);
    appData.cat.avatar = base64;
    upload.classList.add('has-image');
    upload.innerHTML = `<img src="${base64}" alt="Avatar">`;
    saveData(appData);
    showToast('Avatar guardado!');
  });

  document.getElementById('saveProfile').addEventListener('click', () => {
    appData.cat.name = document.getElementById('catName').value;
    appData.cat.title = document.getElementById('catTitle').value;
    appData.cat.breed = document.getElementById('catBreed').value;
    appData.cat.age = document.getElementById('catAge').value;
    appData.cat.birthday = document.getElementById('catBirthday').value;
    appData.cat.favoriteFood = document.getElementById('catFood').value;
    appData.cat.favoriteToy = document.getElementById('catToy').value;
    appData.cat.personality = document.getElementById('catPersonality').value;
    appData.cat.funFact = document.getElementById('catFunFact').value;
    appData.cat.status = document.getElementById('catStatus').value;
    appData.cat.commissionNote = document.getElementById('catCommissionNote').value;
    saveData(appData);
    showToast('Perfil guardado!');
  });
}

function initGallerySection() {
  const upload = document.getElementById('galleryUpload');
  const input = document.getElementById('galleryInput');

  upload.addEventListener('click', () => input.click());

  input.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files);
    const title = document.getElementById('galleryTitle').value || 'Sin titulo';
    for (const file of files) {
      const base64 = await compressImage(file, 800, 0.75);
      appData.gallery.push({
        id: Date.now() + Math.random(),
        src: base64,
        title: title,
        date: new Date().toLocaleDateString('es-ES')
      });
    }
    saveData(appData);
    loadGalleryData();
    showToast(`${files.length} foto(s) agregada(s)!`);
    input.value = '';
    document.getElementById('galleryTitle').value = '';
  });
}

function loadGalleryData() {
  const grid = document.getElementById('galleryGrid');
  grid.innerHTML = '';
  if (appData.gallery.length === 0) {
    grid.innerHTML = '<p class="text-muted" style="font-size: 9px; grid-column: 1/-1; text-align: center; padding: 40px;">No hay fotos en la galeria todavia.</p>';
    return;
  }
  appData.gallery.forEach((item, index) => {
    const div = document.createElement('div');
    div.className = 'admin-gallery-item';
    div.innerHTML = `
      <img src="${item.src}" alt="${item.title}">
      <div class="admin-gallery-item-overlay">
        <button class="pixel-btn pixel-btn-small pixel-btn-danger" onclick="removeGalleryItem(${index})">Eliminar</button>
      </div>
      <div class="admin-gallery-item-title">${item.title}</div>
    `;
    grid.appendChild(div);
  });
}

function removeGalleryItem(index) {
  if (confirm('Eliminar esta foto?')) {
    appData.gallery.splice(index, 1);
    saveData(appData);
    loadGalleryData();
    showToast('Foto eliminada');
  }
}

function initProjectsSection() {
  document.getElementById('addProject').addEventListener('click', () => {
    editingProjectId = null;
    showProjectForm();
  });
}

function loadProjectsData() {
  const list = document.getElementById('projectsList');
  list.innerHTML = '';
  if (appData.projects.length === 0) {
    list.innerHTML = '<p class="text-muted" style="font-size: 9px; text-align: center; padding: 40px;">No hay proyectos todavia. Agrega el primero!</p>';
    return;
  }
  appData.projects.forEach((project, index) => {
    const div = document.createElement('div');
    div.className = 'admin-project-item';
    let imagesHtml = '';
    if (project.images && project.images.length > 0) {
      imagesHtml = '<div class="admin-project-images">';
      project.images.forEach((img, imgIndex) => {
        imagesHtml += `
          <div class="admin-project-image">
            <img src="${img.src}" alt="${img.title}">
            <button class="remove-btn" onclick="removeProjectImage(${index}, ${imgIndex})">x</button>
          </div>
        `;
      });
      imagesHtml += '</div>';
    }
    div.innerHTML = `
      <div class="admin-project-item-header">
        <h3>${project.title}</h3>
        <div>
          <button class="pixel-btn pixel-btn-small" onclick="editProject(${index})">Editar</button>
          <button class="pixel-btn pixel-btn-small pixel-btn-danger" onclick="deleteProject(${index})">Eliminar</button>
        </div>
      </div>
      <p class="text-muted" style="font-size: 8px;">${project.description || 'Sin descripcion'}</p>
      ${project.tags && project.tags.length > 0 ? `<div class="mt-10">${project.tags.map(t => `<span class="pixel-badge">${t}</span>`).join('')}</div>` : ''}
      ${imagesHtml}
    `;
    list.appendChild(div);
  });
}

function showProjectForm(project = null, index = null) {
  const list = document.getElementById('projectsList');
  const isEdit = project !== null;
  const title = isEdit ? project.title : '';
  const desc = isEdit ? (project.description || '') : '';
  const tags = isEdit ? (project.tags || []) : [];
  const images = isEdit ? (project.images || []) : [];

  list.insertAdjacentHTML('afterbegin', `
    <div class="admin-project-item pixel-border-accent" id="projectForm">
      <h3 class="mb-20" style="font-size: 12px; color: var(--pixel-accent);">${isEdit ? 'Editar Proyecto' : 'Nuevo Proyecto'}</h3>
      <div class="admin-form-group">
        <label class="pixel-label">Titulo</label>
        <input type="text" class="pixel-input" id="projectTitleInput" value="${title}" placeholder="Nombre del proyecto">
      </div>
      <div class="admin-form-group">
        <label class="pixel-label">Descripcion</label>
        <textarea class="pixel-input" id="projectDescInput" placeholder="Describe el proyecto...">${desc}</textarea>
      </div>
      <div class="admin-form-group">
        <label class="pixel-label">Tags</label>
        <div class="admin-tag-input" id="projectTagInput">
          ${tags.map(t => `<span class="admin-tag">${t}<button onclick="this.parentElement.remove()">x</button></span>`).join('')}
          <input type="text" id="projectTagField" placeholder="Enter para agregar...">
        </div>
      </div>
      <div class="admin-form-group">
        <label class="pixel-label">Imagenes</label>
        <div class="admin-image-upload" id="projectImageUpload" style="padding: 16px;">
          <div class="upload-placeholder"><span>🖼</span><p>Click para subir imagenes</p></div>
        </div>
        <input type="file" id="projectImageInput" accept="image/*" multiple hidden>
        <div class="admin-project-images mt-10" id="projectImagesPreview">
          ${images.map((img, i) => `<div class="admin-project-image"><img src="${img.src}" alt="${img.title}"><button class="remove-btn" onclick="this.parentElement.remove()">x</button></div>`).join('')}
        </div>
      </div>
      <div class="flex-between mt-20">
        <button class="pixel-btn pixel-btn-success" id="saveProjectBtn">${isEdit ? 'Actualizar' : 'Crear'} Proyecto</button>
        <button class="pixel-btn pixel-btn-secondary" id="cancelProjectBtn">Cancelar</button>
      </div>
    </div>
  `);

  const tagField = document.getElementById('projectTagField');
  tagField.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && tagField.value.trim()) {
      e.preventDefault();
      const tag = document.createElement('span');
      tag.className = 'admin-tag';
      tag.innerHTML = `${tagField.value.trim()}<button onclick="this.parentElement.remove()">x</button>`;
      tagField.parentElement.insertBefore(tag, tagField);
      tagField.value = '';
    }
  });

  const imageUpload = document.getElementById('projectImageUpload');
  const imageInput = document.getElementById('projectImageInput');
  imageUpload.addEventListener('click', () => imageInput.click());
  imageInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files);
    const preview = document.getElementById('projectImagesPreview');
    for (const file of files) {
      const base64 = await compressImage(file, 800, 0.75);
      preview.insertAdjacentHTML('beforeend', `
        <div class="admin-project-image">
          <img src="${base64}" alt="Preview">
          <button class="remove-btn" onclick="this.parentElement.remove()">x</button>
        </div>
      `);
    }
    imageInput.value = '';
  });

  document.getElementById('saveProjectBtn').addEventListener('click', () => {
    const projTitle = document.getElementById('projectTitleInput').value;
    if (!projTitle) { showToast('El titulo es requerido', true); return; }
    const tags = [];
    document.querySelectorAll('#projectTagInput .admin-tag').forEach(t => { tags.push(t.textContent.replace('x', '').trim()); });
    const images = [];
    document.querySelectorAll('#projectImagesPreview .admin-project-image img').forEach(img => { images.push({ src: img.src, title: '' }); });
    const projectData = {
      id: isEdit ? project.id : Date.now(),
      title: projTitle,
      description: document.getElementById('projectDescInput').value,
      tags: tags,
      images: images,
      date: isEdit ? project.date : new Date().toLocaleDateString('es-ES')
    };
    if (isEdit) { appData.projects[index] = projectData; } else { appData.projects.push(projectData); }
    saveData(appData);
    loadProjectsData();
    showToast(isEdit ? 'Proyecto actualizado!' : 'Proyecto creado!');
  });

  document.getElementById('cancelProjectBtn').addEventListener('click', () => { document.getElementById('projectForm').remove(); });
}

function editProject(index) {
  const existing = document.getElementById('projectForm');
  if (existing) existing.remove();
  showProjectForm(appData.projects[index], index);
}

function deleteProject(index) {
  if (confirm('Eliminar este proyecto?')) {
    appData.projects.splice(index, 1);
    saveData(appData);
    loadProjectsData();
    showToast('Proyecto eliminado');
  }
}

function removeProjectImage(projectIndex, imageIndex) {
  appData.projects[projectIndex].images.splice(imageIndex, 1);
  saveData(appData);
  loadProjectsData();
  showToast('Imagen eliminada');
}

function initStatsSection() {
  document.getElementById('addStat').addEventListener('click', addStatRow);
  document.getElementById('saveStats').addEventListener('click', () => {
    const stats = [];
    document.querySelectorAll('.admin-stat-item').forEach(row => {
      const icon = row.querySelector('.stat-icon-input').value;
      const label = row.querySelector('.stat-label-input').value;
      const value = row.querySelector('.stat-value-input').value;
      if (label && value) { stats.push({ label, value, icon }); }
    });
    appData.stats = stats;
    saveData(appData);
    showToast('Estadisticas guardadas!');
  });
}

function loadStatsData() {
  const list = document.getElementById('statsList');
  list.innerHTML = '';
  appData.stats.forEach(stat => { addStatRow(stat); });
}

function addStatRow(stat = null) {
  const list = document.getElementById('statsList');
  const div = document.createElement('div');
  div.className = 'admin-stat-item';
  div.innerHTML = `
    <input type="text" class="pixel-input stat-icon-input" value="${stat ? stat.icon : '🐾'}" placeholder="Icono" style="text-align: center;">
    <input type="text" class="pixel-input stat-label-input" value="${stat ? stat.label : ''}" placeholder="Label">
    <input type="text" class="pixel-input stat-value-input" value="${stat ? stat.value : ''}" placeholder="Valor">
    <button class="pixel-btn pixel-btn-small pixel-btn-danger" onclick="this.parentElement.remove()">x</button>
  `;
  list.appendChild(div);
}

function initAboutSection() {
  const softwareInput = document.getElementById('softwareTagInput');
  softwareInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && softwareInput.value.trim()) {
      e.preventDefault();
      addSoftwareTag(softwareInput.value.trim());
      softwareInput.value = '';
    }
  });
  document.getElementById('saveAbout').addEventListener('click', () => {
    appData.about.bio = document.getElementById('aboutBio').value;
    appData.about.software = tempSoftwareTags;
    appData.about.process = document.getElementById('aboutProcess').value;
    appData.about.currentlyLearning = document.getElementById('aboutLearning').value;
    appData.about.availableFor = [];
    document.querySelectorAll('#availableFor input:checked').forEach(cb => { appData.about.availableFor.push(cb.value); });
    saveData(appData);
    showToast('Acerca de guardado!');
  });
}

function loadAboutData() {
  document.getElementById('aboutBio').value = appData.about.bio || '';
  document.getElementById('aboutProcess').value = appData.about.process || '';
  document.getElementById('aboutLearning').value = appData.about.currentlyLearning || '';
  tempSoftwareTags = [...(appData.about.software || [])];
  renderSoftwareTags();
  document.querySelectorAll('#availableFor input').forEach(cb => { cb.checked = (appData.about.availableFor || []).includes(cb.value); });
}

function addSoftwareTag(tag) {
  if (!tempSoftwareTags.includes(tag)) { tempSoftwareTags.push(tag); renderSoftwareTags(); }
}

function removeSoftwareTag(tag) {
  tempSoftwareTags = tempSoftwareTags.filter(t => t !== tag);
  renderSoftwareTags();
}

function renderSoftwareTags() {
  const container = document.getElementById('softwareInput');
  const input = document.getElementById('softwareTagInput');
  container.querySelectorAll('.admin-tag').forEach(t => t.remove());
  tempSoftwareTags.forEach(tag => {
    const span = document.createElement('span');
    span.className = 'admin-tag';
    span.innerHTML = `${tag}<button onclick="removeSoftwareTag('${tag}')">x</button>`;
    container.insertBefore(span, input);
  });
}

function initSocialSection() {
  document.getElementById('saveSocial').addEventListener('click', () => {
    appData.social.email = document.getElementById('socialEmail').value;
    appData.social.instagram = document.getElementById('socialInstagram').value;
    appData.social.artstation = document.getElementById('socialArtstation').value;
    appData.social.discord = document.getElementById('socialDiscord').value;
    saveData(appData);
    showToast('Redes sociales guardadas!');
  });
}

function loadSocialData() {
  document.getElementById('socialEmail').value = appData.social.email || '';
  document.getElementById('socialInstagram').value = appData.social.instagram || '';
  document.getElementById('socialArtstation').value = appData.social.artstation || '';
  document.getElementById('socialDiscord').value = appData.social.discord || '';
}

function initMusicSection() {
  const upload = document.getElementById('musicUpload');
  const input = document.getElementById('musicInput');

  upload.addEventListener('click', () => input.click());

  input.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      showToast('El archivo debe pesar menos de 6MB', true);
      input.value = '';
      return;
    }
    const base64 = await fileToBase64(file);
    appData.music.src = base64;
    appData.music.name = file.name;
    upload.classList.add('has-image');
    upload.innerHTML = `
      <div style="padding: 20px; text-align: center;">
        <span style="font-size: 40px;">🎵</span>
        <p style="margin-top: 10px;">${file.name}</p>
        <small class="text-muted">${(file.size / 1024 / 1024).toFixed(2)} MB</small>
      </div>
    `;
    saveData(appData);
    showToast('Musica subida!');
  });

  document.getElementById('musicVolume').addEventListener('input', (e) => {
    document.getElementById('musicVolumeLabel').textContent = e.target.value + '%';
  });

  document.getElementById('saveMusic').addEventListener('click', () => {
    appData.music.enabled = document.getElementById('musicEnabled').checked;
    appData.music.volume = parseInt(document.getElementById('musicVolume').value) / 100;
    saveData(appData);
    showToast('Musica guardada!');
  });
}

function loadMusicData() {
  const music = appData.music || {};
  document.getElementById('musicEnabled').checked = music.enabled !== false;
  document.getElementById('musicVolume').value = (music.volume || 0.3) * 100;
  document.getElementById('musicVolumeLabel').textContent = Math.round((music.volume || 0.3) * 100) + '%';

  if (music.src && music.name) {
    const upload = document.getElementById('musicUpload');
    upload.classList.add('has-image');
    upload.innerHTML = `
      <div style="padding: 20px; text-align: center;">
        <span style="font-size: 40px;">🎵</span>
        <p style="margin-top: 10px;">${music.name}</p>
      </div>
    `;
  }
}

function initSettingsSection() {
  document.getElementById('exportData').addEventListener('click', () => {
    downloadProjectZip();
    showToast('ZIP descargado! Extrae en tu carpeta y haz git push.');
  });
  document.getElementById('importBtn').addEventListener('click', () => { document.getElementById('importInput').click(); });
  document.getElementById('importInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        appData = mergeWithDefaults(imported);
        saveData(appData);
        loadAllData();
        countExistingImages();
        showToast('Datos importados!');
      } catch (err) { showToast('Error al importar archivo', true); }
    };
    reader.readAsText(file);
    e.target.value = '';
  });
  document.getElementById('resetData').addEventListener('click', () => {
    if (confirm('Estas seguro? Se eliminaran TODOS los datos.')) {
      if (confirm('Esta accion es IRREVERSIBLE. Continuar?')) {
        appData = resetData();
        saveData(appData);
        loadAllData();
        imageCounter = 0;
        showToast('Datos reseteados');
      }
    }
  });
}
