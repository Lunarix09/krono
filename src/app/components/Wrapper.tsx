"use client"
import React from 'react'
import { ToastContainer } from 'react-toastify'
import NavBar from './NavBar'
import Footer from './Footer'
import CookieBanner from './CookieBanner'

type WrapperProps = {
    children: React.ReactNode
}

const Wrapper = ({ children }: WrapperProps) => {

    // React.useEffect(() => {
    //     window.scrollTo({ top: 0, behavior: "auto" });
    // }, []);

    return (
        <div className='flex flex-col ' >
            <NavBar/>
            <div className="mb-[15vh] w-full" />
            {/* <ToastContainer
                position='top-right'
                autoClose= {5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                pauseOnHover
                draggable
            /> */}
            
            <div className=''>
                {children}
            </div>

            {/* <div className="mb-[12vh] w-full" /> */}

            <Footer />
            <CookieBanner />
        </div>
    )
}

export default Wrapper