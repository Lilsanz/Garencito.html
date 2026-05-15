const STORAGE_KEY = 'catPortfolioData';

const DEFAULT_DATA = {
  cat: {
    name: 'Mi Gatito',
    title: 'El Rey de la Casa',
    breed: '',
    age: '',
    birthday: '',
    personality: '',
    favoriteFood: '',
    favoriteToy: '',
    funFact: '',
    avatar: '',
    status: 'available',
    commissionNote: ''
  },
  stats: [
    { label: 'Siestas Diarias', value: '16hrs', icon: '💤' },
    { label: 'Ronroneos/min', value: '9000', icon: '😻' },
    { label: 'Travesuras', value: '∞', icon: '😈' },
    { label: 'Nivel de Ternura', value: 'SSS', icon: '✨' }
  ],
  gallery: [],
  projects: [],
  social: {
    email: '',
    instagram: '',
    artstation: '',
    discord: ''
  },
  about: {
    bio: '',
    software: [],
    process: '',
    currentlyLearning: '',
    availableFor: []
  },
  music: {
    enabled: true,
    src: '',
    name: '',
    volume: 0.3
  }
};

function loadData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return mergeWithDefaults(parsed);
    }
  } catch (e) {
    console.error('Error loading data:', e);
  }
  return { ...DEFAULT_DATA };
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('Error saving data:', e);
    return false;
  }
}

function mergeWithDefaults(stored) {
  const merged = { ...DEFAULT_DATA, ...stored };
  merged.cat = { ...DEFAULT_DATA.cat, ...stored.cat };
  merged.social = { ...DEFAULT_DATA.social, ...stored.social };
  merged.about = { ...DEFAULT_DATA.about, ...stored.about };
  merged.music = { ...DEFAULT_DATA.music, ...stored.music };
  if (!merged.stats || merged.stats.length === 0) {
    merged.stats = DEFAULT_DATA.stats;
  }
  if (!merged.gallery) merged.gallery = [];
  if (!merged.projects) merged.projects = [];
  return merged;
}

function resetData() {
  localStorage.removeItem(STORAGE_KEY);
  return { ...DEFAULT_DATA };
}

function compressImage(file, maxWidth = 800, quality = 0.7) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function fileToBase64(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.readAsDataURL(file);
  });
}
