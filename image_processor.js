const ImageEngine = {
  customImage: null,
  isCustomLoaded: false,
  presetType: 'test_card', // 'candle', 'arrow', 'pin', 'letter_f', 'custom'

  // Load a file directly from user device storage
  loadFromDevice(file, callback) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        ImageEngine.customImage = img;
        ImageEngine.isCustomLoaded = true;
        ImageEngine.presetType = 'custom';
        if (callback) callback();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  },

  // Generates clean procedural high-contrast optical test targets
  createLetterFBitmap() {
    const off = document.createElement('canvas');
    off.width = 120;
    off.height = 180;
    const octx = off.getContext('2d');

    octx.fillStyle = '#ffffff';
    octx.fillRect(0, 0, 120, 180);

    octx.fillStyle = '#000000';
    octx.font = 'bold 120px monospace';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.fillText('F', 60, 90);

    return off;
  }
};

