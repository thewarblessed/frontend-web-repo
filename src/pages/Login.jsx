import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleLogin = async () => {
        setError("");
        if (!email || !password) {
            setError("Email and password are required");
            return;
        }
        try {
            const res = await api.post("/login", { email, password });
            localStorage.setItem("token", res.data.access_token);
            navigate("/home");

        } catch (err) {
            if (err.response && err.response.status === 401) {
                setError("Invalid credentials");
            } else {
                setError("Something went wrong. Try again.");
            }
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <div className="w-full max-w-md p-8 bg-white rounded shadow">
                <div style={{ padding: "20px" }}>
                    <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">IP Geo</h2>
                    {error && <div role="alert" className="alert alert-error mb-4 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{error}</span>
                    </div>}

                    <input
                        type="email"
                        placeholder="Email"
                        className="w-full p-3 mb-4 border rounded"
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <br />
                    <input
                        type="password"
                        placeholder="Password"
                        className="w-full p-3 mb-4 border rounded"
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <br />

                    <button className="btn btn-block bg-blue-500 hover:bg-blue-600 text-white" onClick={handleLogin}>Login</button>

                </div>
            </div>
        </div>


        // <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
        //     <div className="w-full max-w-md p-8 bg-white rounded shadow">
        //         <h2 className="text-2xl font-bold mb-6 text-center">Login</h2>
        //         {error && <p className="text-red-500 mb-4">{error}</p>}
        //         <input
        //             type="email"
        //             placeholder="Email"
        //             className="w-full p-3 mb-4 border rounded"
        //             onChange={(e) => setEmail(e.target.value)}
        //         />
        //         <input
        //             type="password"
        //             placeholder="Password"
        //             className="w-full p-3 mb-6 border rounded"
        //             onChange={(e) => setPassword(e.target.value)}
        //         />
        //         <button
        //             onClick={handleLogin}
        //             className="w-full bg-blue-500 text-white p-3 rounded hover:bg-blue-600 transition"
        //         >   Login</button>
        //     </div>
        // </div>
    );
}

export default Login;