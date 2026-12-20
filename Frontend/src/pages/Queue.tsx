import useQueue from '../hooks/useQueue'

export default function Queue() {

    const {
        queue,
        loading,
        error,
        fetchQuery
    } = useQueue();

  return (

    <div className='p-8'>

        <div className='mb-8 flex items-center justify-between'>

            <div>

                <h2 className='text-2xl font-semibold text-gray-800'>
                    Waiting Queue
                </h2>

                <p className='text-sm text-gray-500 mt-1'>
                    View users waiting for a washing machine.
                </p>
            </div>

            <button
                onClick={fetchQuery}
                className='bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700'
            >
                Refresh
            </button>
        </div>

        <div className='bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-6'>

        <p className='text-sm text-gray-500'>
            Total Users Waiting
        </p>

        <h2 className='text-3xl font-semibold text-gray-800 mt-1.5'>
            {queue.length}
        </h2>
    </div>

    {loading && (
        <p className='text-gray-500'>
        Loading waiting queue...
    </p>
    )}

    {!loading && !error && (

        <div className='bg-red-50 p-4 rounded-lg'>

            <p className='text-red-600'>{error}</p>

            <button
                onClick={fetchQuery}
                className='text-blue-600 mt-2'
            >
                Try Again
            </button>
        </div>
    )}

    {!loading && !error && (

        queue.length === 0 ? (

            <div className='bg-white border border-gray-200 rounded-xl p-10 text-center'>

                <h3 className='text-lg font-semibold text-gray-700'>
                    No Users in Queue
                </h3>

                <p className='text-sm text-gray-500 mt-2'>
                    Currently, nobody is waiting for a washing machine.
                </p>
            </div>

        ) : (

            <div className='bg-white rounded-xl border border-gray-200 p-5'>
                <h3 className='font-semibold text-gray-300 mb-4'>
                    Users in Waiting Queue
                </h3>

                <div className='space-y-3'>
                    {queue.map((entry, index) => (

                        <div key={entry.id} className='flex items-center justify-between border border-gray-100 rounded-lg p-4'>
                            <div className='flex items-center gap-3'>

                                <div className='w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold'>
                                    {index + 1}
                                </div>

                                <div>
                                    <p className='font-medium text-gray-800'>
                                        {entry.userName}
                                    </p>

                                    <p className='text-xs text-gray-500'>
                                        Joined: {new Date(entry.createdAt).toLocaleString()}
                                    </p>
                                </div>
                            </div>

                            <span className='text-xs bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full'>
                                Waiting
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        )
    )}

    </div>
    
)
}

