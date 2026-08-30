(function () {
  'use strict';

  // Default QR code styling options used by the generator.
  const DEFAULT_OPTIONS = {
    width: 320,
    height: 320,
    type: 'canvas',
    margin: 10,
    qrOptions: {
      typeNumber: 0,
      mode: 'Byte',
      errorCorrectionLevel: 'M'
    },
    dotsOptions: {
      color: '#1c7ae6',
      type: 'rounded'
    },
    backgroundOptions: {
      color: '#ffffff'
    },
    imageOptions: {
      hideBackgroundDots: false,
      imageSize: 0.32,
      margin: 10,
      crossOrigin: 'anonymous'
    },
    cornersSquareOptions: {
      type: 'extra-rounded'
    },
    cornersDotOptions: {
      type: 'dot'
    }
  };

  // Small wrapper around qr-code-styling to keep main.js readable and consistent.
  function QRCodeGenerator(container) {
    this.container = container;
    this.instance = null;
  }

  QRCodeGenerator.prototype.create = function create(data, options) {
    const finalOptions = Object.assign({}, DEFAULT_OPTIONS, options || {});

    if (!this.instance) {
      this.instance = new QRCodeStyling({
        data: data || '',
        ...finalOptions
      });
      this.instance.append(this.container);
      return this.instance;
    }

    this.instance.update({
      data: data || '',
      ...finalOptions
    });

    return this.instance;
  };

  QRCodeGenerator.prototype.clear = function clear() {
    if (!this.instance) {
      return;
    }

    this.instance.clear();
    this.instance = null;
  };

  QRCodeGenerator.prototype.download = function download(fileName, extension) {
    if (!this.instance) {
      return;
    }

    this.instance.download({
      name: fileName || 'qr-code-generator',
      extension: extension || 'png'
    });
  };

  QRCodeGenerator.prototype.getRawData = async function getRawData(type) {
    if (!this.instance) {
      return null;
    }

    return this.instance.getRawData(type || 'png');
  };

  window.QRCodeGenerator = QRCodeGenerator;
})();
