import React from 'react'
import Navbar from '@/components/common/Navbar'
import SellerMessages from '../seller/SellerMessages'

const ChatMessages = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1 py-10 sm:py-14">
        <div className="container-luxury">
          <SellerMessages />
        </div>
      </main>
    </div>
  )
}

export default ChatMessages
