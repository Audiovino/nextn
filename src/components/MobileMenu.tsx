
"use client";

import { useState } from 'react';
import Link from 'next/link';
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
          <div className="rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 bg-slate-900 divide-y-2 divide-slate-800">
            <div className="pt-5 pb-6 px-5">
              <div className="flex items-center justify-between">
                 <Link href="/" className="flex items-center gap-2 group">
                    <div className="text-white font-bold text-xl text-shadow">encaprop</div>
                </Link>
                <div className="-mr-2">
                  <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                    <X className="h-6 w-6 text-white" />
                  </Button>
                </div>
              </div>
              <div className="mt-6">
                <nav className="grid gap-y-4">
                  {navLinks.map(link => (
                      <Link key={link.href} href={link.href} className="flex items-center p-3 text-base font-medium text-white rounded-md hover:bg-slate-800" onClick={() => setMobileMenuOpen(false)}>
                          {link.text}
                      </Link>
                  ))}
                  <hr className="border-slate-800" />
                  <Link href="/login" className="flex items-center p-3 text-base font-medium text-white rounded-md hover:bg-slate-800" onClick={() => setMobileMenuOpen(false)}>Ingresar</Link>
                  <Link href="/register" className="flex items-center p-3 text-base font-medium text-white rounded-md hover:bg-slate-800" onClick={() => setMobileMenuOpen(false)}>Crear Cuenta</Link>
                </nav>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
