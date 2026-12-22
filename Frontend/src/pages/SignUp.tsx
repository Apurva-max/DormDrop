import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

export default function SignUp() {

    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");

    const handleSignup = async (e: React.FormEvent) => {

        e.preventDefault();
        setError("");

        if(password !== confirm) {
            setError("Password do not match");
            return;
        }

        try {
            
            const response = await fetch("https://dormdrop-production-f0ca8f16.up.railway.app/api/auth/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            })

            const data = await response.json();

            if(!response.ok){
                setError(data.message);
                return;
            }

            alert("Account created successfully!");

            navigate("/login");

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
                Create your account
            </p>

            <form onSubmit={handleSignup} className='space-y-5'>

                <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Full Name
                    </label>

                    <input 
                        type='text'
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder='Enter your name'
                        required
                        className='w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500'
                    />
                </div>

                <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Email
                    </label>

                    <input 
                        type= "email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder='Enter your email'
                        required
                        className='w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500'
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
                        placeholder='Create password'
                        required
                        className='w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500'
                    />
                </div>

                <div>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Confirm Password
                    </label>

                    <input 
                        type='password'
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        placeholder='Confirm Password'
                        required
                        className='w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500'
                    />
                </div>

                {error && (
                    <p className='text-sm text-red-600'>{error}</p>
                )}

                <button
                    type='submit'
                    className='w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition'
                >
                    Create Account
                </button>
            </form>

            <p className='text-center text-sm text-gray-500 mt-6'>
                Already have an account ?{" "}
                <Link to="/login" className='text-blue-600 font-semibold'>
                Login
                </Link>
            </p>
        </div>
    </div>
  )
}

