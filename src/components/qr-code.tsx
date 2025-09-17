// A simplified QR code generator component that creates an SVG.
// In a real application, you might use a library like 'qrcode.react'.
"use client";

import React, { useState, useEffect } from 'react';

type QRCodeProps = {
  value: string;
  size?: number;
};

export const QRCode: React.FC<QRCodeProps> = ({ value, size = 128 }) => {
  // This is a placeholder visual representation of a QR code.
  // It does not encode the actual `value`.
  const [cells, setCells] = useState<boolean[]>([]);
  
  useEffect(() => {
      // Generate the QR pattern only on the client-side to avoid hydration mismatch
      const n = 21; // QR code version 1 has a 21x21 grid
      const generatedCells = Array.from({ length: n * n }).map(() => Math.random() > 0.5);
      setCells(generatedCells);
  }, []); // Empty dependency array means this runs once on mount

  if (cells.length === 0) {
    // Render a placeholder while the client-side code runs
    return <div style={{ width: size, height: size }} className="bg-muted rounded-md animate-pulse" />;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 21 21`}
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="crispEdges"
      aria-label={`QR code for ${value}`}
      className="bg-white p-1 rounded-md"
    >
      <title>{value}</title>
      {cells.map((isFilled, i) => {
        if (!isFilled) return null;
        const x = i % 21;
        const y = Math.floor(i / 21);
        return <rect key={i} x={x} y={y} width="1" height="1" className="fill-current text-black" />;
      })}
    </svg>
  );
};
