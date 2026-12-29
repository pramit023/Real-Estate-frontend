import React from 'react'
import { motion, useReducedMotion } from 'motion/react'
import Navbar from '@/components/common/Navbar'
import Logo from '@/components/common/Logo'
import architecturalImg from '@/assets/bannerimage.png'

const AuthShell = ({ title, subtitle, children, footer }) => {
  const reduce = useReducedMotion()

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 sm:py-14">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-border bg-card shadow-[0_24px_60px_-28px_rgba(20,20,19,0.16)] lg:grid-cols-12"
        >
          {/* Architectural Visual Panel */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-foreground p-10 text-white lg:col-span-5 lg:flex">
            <img
              src={architecturalImg}
              alt="Modern luxury residence"
              className="absolute inset-0 h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/55" />

            <div className="relative z-10">
              <Logo light />
            </div>

            <div className="relative z-10">
              <p className="font-serif text-2xl font-normal leading-snug text-white">
                &ldquo;Architecture is the learned game, correct and magnificent, of forms assembled
                in the light.&rdquo;
              </p>
              <p className="mt-4 text-xs tracking-[0.14em] uppercase text-white/65">
                Verified Marketplace &bull; Direct Seller Access
              </p>
            </div>
          </div>

          {/* Form Panel */}
          <div className="flex flex-col justify-center p-7 sm:p-11 lg:col-span-7">
            <div className="mb-8">
              <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
              )}
            </div>

            {children}

            {footer && <div className="mt-7 border-t border-border/70 pt-5 text-center text-sm text-muted-foreground">{footer}</div>}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default AuthShell
