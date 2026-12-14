import type { ReactNode } from 'react';
import { BrandMark } from '../BrandMark';

/**
 * Оболочка экранов входа / регистрации по макету Figma (Login / Default 1440×1024).
 * Logo `17:2939`: 118×47.552; gap to card tightened from Figma ≈86.45px → 68px (чуть ближе).
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div
      className="relative flex min-h-screen items-center justify-center bg-[#F2F3F5] font-sans text-black"
      style={{ fontFamily: 'Rubik, Inter, system-ui, sans-serif' }}
    >
      <div className="relative w-full max-w-[516px]">
        <div className="absolute left-1/2 bottom-[calc(100%+68px)] w-[118px] -translate-x-1/2">
          <BrandMark />
        </div>
        <div className="w-full rounded-[28px] bg-white px-12 py-12">{children}</div>
      </div>
    </div>
  );
}
