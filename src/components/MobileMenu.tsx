
"use client";

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';

interface NavLink {
  href: string;
  text: string;
}

interface MobileMenuProps {
  navLinks: NavLink[];
}

export function MobileMenu({ navLinks }: MobileMenuProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <div className="md:hidden">
        <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(true)}>
          <Menu className="h-6 w-6 text-white" />
        </Button>
      </div>
      {mobileMenuOpen && (
        <div className="absolute top-0 inset-x-0 p-2 transition transform origin-top-right md:hidden z-30">
          <div className="rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 bg-slate-900/80 backdrop-blur-sm divide-y-2 divide-slate-800">
            <div className="pt-5 pb-6 px-5">
              <div className="flex items-center justify-between">
                 <Link href="/" className="flex items-center gap-2 group">
                   <Image src="https://firebasestorage.googleapis.com/v0/b/encaprop.firebasestorage.app/o/Captura_de_pantalla_2025-07-26_211521-removebg-preview.png?alt=media&token=8a061b1f-c64f-40f5-95ad-7b24531b1da7" alt="Encaprop Logo" width={144} height={32} className="object-contain" />
                </Link>
                <div className="-mr-2">
                  <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                    <X className="h-6 w-6 text-white" />
                  </Button>
                </div>
              </div>
              <div className="mt-6">
                <nav className="grid gap-y-2">
                  {navLinks.map(link => (
                      <Link key={link.href} href={link.href} className="flex items-center p-3 text-base font-medium text-white rounded-md bg-black/20 border border-transparent hover:bg-black/30 hover:border-white/10 hover:shadow-lg transition-all" onClick={() => setMobileMenuOpen(false)}>
                          {link.text}
                      </Link>
                  ))}
                  <hr className="border-slate-800 my-2" />
                  <Link href="/login" className="flex items-center p-3 text-base font-medium text-white rounded-md bg-black/20 border border-transparent hover:bg-black/30 hover:border-white/10 hover:shadow-lg transition-all" onClick={() => setMobileMenuOpen(false)}>Ingresar</Link>
                  <Button asChild className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" onClick={() => setMobileMenuOpen(false)}>
                    <Link href="/register">Crear Cuenta</Link>
                  </Button>
                </nav>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
