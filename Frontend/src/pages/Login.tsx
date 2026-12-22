import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

export default function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleLogin = async (e: React.FormEvent) => {

        e.preventDefault();
        setError("");

        try {
            
            const response = await fetch("https://dormdrop-production-f0ca8f16.up.railway.app/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            )

            const data = await response.json();

            if(!response.ok){
                setError(data.message);
                return;
            }

            sessionStorage.setItem("token", data.token);

            sessionStorage.setItem("user", JSON.stringify(data.user));

            navigate("/dashboard");

        } catch (error) {

            setError("Something went wrong. Please try again");
            
        }
    }
  return (

    <div className='min-h-screen bg-[#F7F8FA] flex items-center justify-center p-5'>

        <div className='w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 p-8'>

            <h1 className='text-3xl font-bold text-gray-800 text-center'>
                DormDrop
            </h1>

            <p className='text-gray-500 text-center mt-2 mb-8'>
                Welcome back! Login to your account
            </p>

            <form onSubmit={handleLogin} className='space-y-5'>

                <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Email
                    </label>

                    <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder='Enter your email'
                        required
                        className='w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:right-2 focus:ring-blue-500'
                    />
                </div>

                <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Password
                    </label>

                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder='Enter your password'
                        required
                        className='w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500'
                    />
                </div>

                {error && (
                    <p className='text-sm text-red-600'>{error}</p>
                )}

                <button
                    type='submit'
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition">
                Login
                </button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-6">
                    Don't have an account?{" "}
                    <Link to="/signup" className="text-blue-600 font-semibold">
                        Sign up
                    </Link>
                </p>
        </div>
    </div>
  )
}

