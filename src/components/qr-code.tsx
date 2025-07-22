// A simplified QR code generator component that creates an SVG.
// In a real application, you might use a library like 'qrcode.react'.
"use client";

import React from 'react';

type QRCodeProps = {
  value: string;
  size?: number;
};

export const QRCode: React.FC<QRCodeProps> = ({ value, size = 128 }) => {
  // This is a placeholder visual representation of a QR code.
  // It does not encode the actual `value`.
  const n = 21; // QR code version 1 has a 21x21 grid
  const cells = Array.from({ length: n * n }).map((_, i) => Math.random() > 0.5);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${n} ${n}`}
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="crispEdges"
      aria-label={`QR code for ${value}`}
      className="bg-white p-1 rounded-md"
    >
      <title>{value}</title>
      {cells.map((isFilled, i) => {
        if (!isFilled) return null;
        const x = i % n;
        const y = Math.floor(i / n);
        return <rect key={i} x={x} y={y} width="1" height="1" className="fill-current text-black" />;
      })}
    </svg>
  );
};
