import { LayoutDashboard, WashingMachine, Users, Bell, Settings, Droplets, User } from 'lucide-react'
import {NavLink} from "react-router-dom";


export type Page = | "Dashboard" | "Machines" | "Queue" | "Notifications";

export default function Sidebar() {

    return (

        <aside className='w-64 min-h-screen bg-[#17191F] text-white p-4 flex flex-col'>

            <h2 className='text-2xl font-bold mb-2 flex items-center gap-2'>
                <Droplets className='text-blue-400'/>
                DormDrop
            </h2>

            <p className='text-xs text-gray-400 mb-8'>
                Laundary Management
            </p>

            <ul className='flex flex-col gap-2'>

                <li>
                    <NavLink 
                        to="/dashboard"
                        className={({isActive}) => 
                            `w-full flex items-center gap-3 p-3 rounded-lg ${isActive
                                ? "bg-[#303642] text-white"
                                : "text-gray-400 hover:bg-[#252932]" 
                            }`
                        }
                    >

                        <LayoutDashboard size={18} />
                        Dashboard
                    </NavLink>
                </li>

                <li>
                    <NavLink
                        to="/machines"
                        className={({isActive}) => 
                            `w-full flex items-center gap-3 p-3  rounded-lg ${isActive
                                ? "bg-[#303642] text-white"
                                : "text-gray-400 hover:bg-[#252932]"
                            }`
                        }
                    >
                        <WashingMachine size={18} />
                        Machines
                    </NavLink>
                </li>

                <li>
                    <NavLink
                        to="/queue"
                        className={({isActive}) => 
                            `w-full flex items-center gap-3 p-3 rounded-lg ${isActive
                                ? "bg-[#303642] text-white"
                                : "text-gray-400 hover:bg-[#252932]"
                            }`
                        }
                    >
                        <Users size={18} />
                        Waiting Queue
                    </NavLink>
                </li>

                <li>
                    <NavLink
                        to="/notifications"
                        className={({isActive}) =>
                            `w-full flex items-center gap-3 p-3 rounded-lg ${isActive
                                ? "bg-[#303642] text-white"
                                : "text-gray-400 hover:bg-[#252932]"
                            }`
                        }
                    >
                        <Bell size={18} />
                        Notifications
                    </NavLink>
                </li>
            </ul>

            <div className='mt-auto border-t border-gray-700 pt-4'>

                <NavLink to={"/settings"} className={({isActive}) => 
                    `flex items-center gap-3 p-3 rounded-lg ${
                        isActive 
                        ? "bg-[#303642] text-white"
                        : "text-gray-400 hover:bg-[#252932]"
                    }`
                }>

                    <Settings size={18} />
                    Settings

                </NavLink>

                <p className='text-xs text-gray-500 px-3 mt-3'>
                    DormDrop v1.0
                </p>
            </div>

        </aside>
    )
}
