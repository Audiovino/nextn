
// components/modals/InstagramToolModal.jsx
'use client';

import { useState, useRef, Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import JSZip from 'jszip';

export default function InstagramToolModal({ isOpen, onClose }) {
  const [processedImages, setProcessedImages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [format, setFormat] = useState('square');
  const [quality, setQuality] = useState(0.9);
  const [fit, setFit] = useState('cover');
  const [bgColor, setBgColor] = useState('#ffffff');
  const fileInputRef = useRef(null);

  const getInstagramDimensions = (format) => {
    switch(format) {
      case 'square': return { width: 1080, height: 1080 };
      case 'portrait': return { width: 1080, height: 1350 };
      case 'landscape': return { width: 1080, height: 566 };
      default: return { width: 1080, height: 1080 };
    }
  };

  const processImage = (file, dimensions, quality, fit, bgColor, index) => {
    return new Promise((resolve) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      img.onload = () => {
        canvas.width = dimensions.width;
        canvas.height = dimensions.height;
        
        if(!ctx) {
            console.error("Could not get 2d context");
            return;
        }

        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        let drawWidth, drawHeight, drawX, drawY;

        if (fit === 'cover') {
          const scale = Math.max(dimensions.width / img.width, dimensions.height / img.height);
          drawWidth = img.width * scale;
          drawHeight = img.height * scale;
          drawX = (dimensions.width - drawWidth) / 2;
          drawY = (dimensions.height - drawHeight) / 2;
        } else if (fit === 'contain') {
          const scale = Math.min(dimensions.width / img.width, dimensions.height / img.height);
          drawWidth = img.width * scale;
          drawHeight = img.height * scale;
          drawX = (dimensions.width - drawWidth) / 2;
          drawY = (dimensions.height - drawHeight) / 2;
        } else {
          drawWidth = dimensions.width;
          drawHeight = dimensions.height;
          drawX = 0;
          drawY = 0;
        }

        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

        canvas.toBlob((blob) => {
          if(!blob) return;
          const url = URL.createObjectURL(blob);
          resolve({
            blob,
            url,
            name: `instagram_${index}.jpg`,
            size: blob.size,
            originalName: file.name
          });
        }, 'image/jpeg', quality);
      };

      img.src = URL.createObjectURL(file);
    });
  };

  const handleProcess = async () => {
    const files = fileInputRef.current?.files;
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    setProcessedImages([]);

    const dimensions = getInstagramDimensions(format);
    const newProcessedImages = [];

    for (let i = 0; i < files.length; i++) {
      try {
        const processedImage = await processImage(files[i], dimensions, quality, fit, bgColor, i + 1);
        newProcessedImages.push(processedImage);
      } catch (error) {
        console.error('Error:', error);
      }
    }

    setProcessedImages(newProcessedImages);
    setIsProcessing(false);
  };

  const downloadImage = (url, filename) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadAll = async () => {
    if (processedImages.length === 0) return;

    const zip = new JSZip();
    processedImages.forEach((img) => {
      zip.file(img.name, img.blob);
    });

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'instagram_images.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    URL.revokeObjectURL(url);
  };

  const resetModal = () => {
    setProcessedImages([]);
    setIsProcessing(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-40" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-lg bg-white shadow-xl transition-all">
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">📸</div>
                      <div>
                        <Dialog.Title className="text-lg font-semibold text-white">
                          Instagram Carousel
                        </Dialog.Title>
                        <p className="text-purple-100 text-sm">Optimiza tus imágenes para Instagram</p>
                      </div>
                    </div>
                    <button
                      onClick={handleClose}
                      className="rounded-full p-1 text-purple-100 hover:bg-purple-700 hover:text-white transition-colors"
                    >
                      <XMarkIcon className="h-6 w-6" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="px-6 py-6 max-h-96 overflow-y-auto">
                  {/* Form */}
                  <div className="space-y-4 mb-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Formato</label>
                        <select 
                          value={format} 
                          onChange={(e) => setFormat(e.target.value)}
                          className="w-full p-2 text-sm border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                        >
                          <option value="square">Cuadrado</option>
                          <option value="portrait">Vertical</option>
                          <option value="landscape">Horizontal</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Calidad</label>
                        <select 
                          value={quality} 
                          onChange={(e) => setQuality(parseFloat(e.target.value))}
                          className="w-full p-2 text-sm border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                        >
                          <option value={0.95}>Máxima</option>
                          <option value={0.9}>Alta</option>
                          <option value={0.8}>Media</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Ajuste</label>
                        <select 
                          value={fit} 
                          onChange={(e) => setFit(e.target.value)}
                          className="w-full p-2 text-sm border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                        >
                          <option value="cover">Cubrir</option>
                          <option value="contain">Contener</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Fondo</label>
                        <input 
                          type="color" 
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          className="w-full h-8 border border-gray-300 rounded-md"
                        />
                      </div>
                    </div>

                    <div>
                      <input 
                        ref={fileInputRef}
                        type="file" 
                        multiple 
                        accept="image/*"
                        className="w-full p-2 text-sm border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>

                  {/* Processing */}
                  {isProcessing && (
                    <div className="text-center py-6">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-3"></div>
                      <p className="text-gray-600 text-sm">Procesando...</p>
                    </div>
                  )}

                  {/* Preview */}
                  {processedImages.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <div className="text-sm text-gray-600">
                          {processedImages.length} imágenes • {(processedImages.reduce((sum, img) => sum + img.size, 0) / (1024 * 1024)).toFixed(1)} MB
                        </div>
                        <button 
                          onClick={downloadAll}
                          className="bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2 rounded-md transition-colors"
                        >
                          📥 Descargar ZIP
                        </button>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-60 overflow-y-auto">
                        {processedImages.map((image, index) => (
                          <div key={index} className="bg-gray-50 rounded-lg overflow-hidden">
                            <img 
                              src={image.url} 
                              alt={image.name}
                              className="w-full h-24 object-cover"
                            />
                            <div className="p-2">
                              <p className="text-xs truncate font-medium">{image.name}</p>
                              <p className="text-xs text-gray-500">{(image.size / 1024).toFixed(1)} KB</p>
                              <button 
                                onClick={() => downloadImage(image.url, image.name)}
                                className="mt-1 w-full bg-blue-600 hover:bg-blue-700 text-white text-xs py-1 rounded transition-colors"
                              >
                                Descargar
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-3 flex justify-between">
                  <button
                    onClick={resetModal}
                    className="text-gray-600 hover:text-gray-800 text-sm transition-colors"
                  >
                    🔄 Reiniciar
                  </button>
                  <button
                    onClick={handleProcess}
                    disabled={isProcessing}
                    className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    {isProcessing ? 'Procesando...' : '✨ Procesar'}
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
