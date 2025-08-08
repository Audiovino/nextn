
"use client";

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

export default function TrucoLobbyPage() {
  const { user, loading } = useAuth();
  const { toast } = useToast();

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast({
        title: "¡Sesión iniciada!",
        description: "Ahora podés jugar al truco.",
      });
    } catch (error) {
      console.error("Error during sign-in:", error);
      toast({
        variant: "destructive",
        title: "Error de autenticación",
        description: "No se pudo iniciar sesión con Google.",
      });
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center h-full">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-lg">Cargando tu sesión...</p>
        </div>
      );
    }
    
    if (user) {
      return (
        <>
          <div id="userInfo" className="mb-4 text-lg">
            Bienvenido, {user.displayName || "Jugador"}
          </div>
          <div id="mesa">
            <div className="jugador" id="jugador1">Tú</div>
            <div className="jugador" id="jugador2">Esperando...</div>
            <div className="jugador" id="jugador3">Esperando...</div>
            <div className="jugador" id="jugador4">Esperando...</div>
          </div>
        </>
      );
    }
    
    return (
       <div className="flex flex-col items-center justify-center h-full">
         <p className="mb-4 text-lg">Debes iniciar sesión para jugar.</p>
         <Button onClick={handleLogin}>Iniciar Sesión con Google</Button>
       </div>
    );
  };

  return (
    <>
      <style jsx global>{`
        .truco-lobby-container {
          background: #0b5d26;
          color: white;
          font-family: Arial, sans-serif;
          text-align: center;
          margin: 0;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 10px;
          border-radius: var(--radius);
        }
        #mesa {
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-template-rows: 1fr 1fr;
          gap: 10px;
          flex-grow: 1;
          width: 100%;
          height: 100%;
        }
        .jugador {
          background: #146c2e;
          border: 2px solid #fff;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2em;
          min-height: 100px;
        }
        .truco-lobby-container button {
          padding: 10px 20px;
          font-size: 1em;
          background: #ffcc00;
          color: #0b5d26;
          font-weight: bold;
          border: none;
          border-radius: 5px;
          cursor: pointer;
        }
      `}</style>
      <div className="truco-lobby-container">
        <h1 className="text-2xl font-bold mb-4">Sala de Truco</h1>
        {renderContent()}
      </div>
    </>
  );
}
