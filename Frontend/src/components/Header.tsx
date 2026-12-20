import React, { useState } from 'react'

import { Bell, UserRound, ChevronDown } from 'lucide-react'
import { useNavigate } from 'react-router-dom';

interface Header_Props {
    title: string;
    userName: string
}

export default function Header({ title, userName}: Header_Props) {

    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setProfile(false);

        navigate("/login", {replace: true});
    }

    const [profile, setProfile] = useState(false);

    return (

        <header className='w-full bg-white border-b border-gray-200 px-8 py-5 flex items-center justify-between'>

            <div>
                <h1 className='text-2xl font-bold text-gray-800'>
                    {title}
                </h1>

            <p className='text-sm text-gray-500 mt-1'>
                Welcome Back {userName}!
            </p>
            </div>

            <div className='flex items-center gap-5'>
                <button 
                onClick={() => navigate("/notifications")}
                className='relative text-gray-500 hover:text-blue-600'>
                    <Bell size={18} />

                    <span className='absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full'>

                    </span>

                    </button>

                    <div className='relative'>

                        <button
                            onClick={() => setProfile(!profile)}
                            className='flex items-center gap-3'
                        >
                            <div className='w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center shrink-0'>

                                <span className='text-blue-700 font-semibold text-lg leading-none'>
                                    {userName.charAt(0).toUpperCase()}
                                </span>
                            </div>

                            <div className='text-left'>

                                <p className='text-sm font-semibold text-gray-800'>
                                    {userName}
                                </p>

                                <p className='text-xs text-gray-500'>
                                    User
                                </p>
                            </div>

                            <ChevronDown size={16} className='text-gray-500' />
                        </button>

                        {profile && (

                            <div className='absolute right-0 top-14 w-44 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-50'>

                                <button 
                                onClick={() => {
                                    setProfile(false);
                                    navigate("/settings");
                                }}
                                className='w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md'
                                >
                                    
                                    Settings
                                </button>

                                <button
                                    onClick={handleLogout}
                                    className='w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md'
                                >
                                    LogOut
                                </button>
                            </div>
                        )}
                    </div>
            </div>
        </header>
    )
}
