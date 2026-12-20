import type { ReactNode } from 'react'

interface StatCard_Prop {
    title: string,
    value: number,
    description: string,
    icon: ReactNode,
    iconColor: string
}

export default function StatCard({title, value, description, icon, iconColor}: StatCard_Prop) {
  return (
    <div className='bg-white p-5 rounded-xl border border-gray-200 shadow-sm'>

        <div className='flex items-center justify-between mb-4'>
        <p className='text-sm text-gray-500'>
            {title}
        </p>

        <div className={`p-2 rounded-lg ${iconColor}`}>
            {icon}
        </div>

        </div>

        <h2 className='text-3xl font-bold text-gray-800'>
            {value}
        </h2>

        <p className='text-xs text-gray-500 mt-2'>
            {description}
        </p>
    </div>
  )
}

