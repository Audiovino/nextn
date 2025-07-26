// app/registro-encargado/page.tsx
"use client"; // Muy importante: indica que es un componente de cliente

import { useState } from 'react';
import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// --- Configuración de Firebase ---
// Es mejor mover esto a un fichero separado (e.g., 'lib/firebase.ts')
// pero por ahora lo dejamos aquí para que sea más simple.
const firebaseConfig = {
  apiKey: "AIzaSyDm4us4-QmtyCOCmpIyhtjN7CktM1i35PM", // ¡IMPORTANTE! Reemplaza con tu API Key
  authDomain: "encaprop-49e68.firebaseapp.com",
  projectId: "encaprop",
  storageBucket: "encaprop.appspot.com", // Corregido: usa .appspot.com
  messagingSenderId: "798701196232",
  appId: "1:798701196232:web:40e310b1878a10f18be6fd"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

// --- Componente de la página ---
export default function RegistroEncargadoPage() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const storageRef = ref(storage, `imagenes_edificios/${file.name}`);

    try {
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      setImageUrl(url);
      console.log('Imagen subida:', url);
    } catch (error) {
      console.error('Error al subir la imagen:', error);
      alert('Hubo un error al subir la imagen.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-slate-100 flex items-center justify-center min-h-screen">
      <form className="bg-white p-6 rounded-lg shadow-md space-y-4 font-semibold w-full max-w-md">
        <h2 className="text-xl font-semibold text-center">Registro de Encargado</h2>
        
        <div className="space-y-2">
          <label htmlFor="foto-edificio" className="block text-sm font-medium">Foto del edificio:</label>
          <input 
            id="foto-edificio"
            type="file" 
            accept="image/*" 
            onChange={handleImageUpload}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            disabled={isUploading}
          />
          {isUploading && <p className="text-sm text-blue-600">Subiendo imagen...</p>}
          {imageUrl && (
            <div className="mt-4">
              <img 
                src={imageUrl} 
                alt="Vista previa del edificio" 
                className="max-w-full h-auto rounded-lg"
              />
            </div>
          )}
        </div>

        <input type="text" placeholder="Nombre" className="w-full p-2 border rounded" />
        <input type="tel" placeholder="Teléfono" className="w-full p-2 border rounded" />
        <input type="text" placeholder="Edificio" className="w-full p-2 border rounded" />
        
        <button 
          type="submit" 
          className="w-full bg-green-500 text-white p-2 rounded hover:bg-green-600 disabled:bg-gray-400"
          disabled={isUploading}
        >
          {isUploading ? 'Espere...' : 'Registrarse'}
        </button>
      </form>
    </div>
  );
}
