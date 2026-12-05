
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
    const navigate = useNavigate();

    const username = localStorage.getItem("username");

    const [show, setShow] = useState(false);
    const [name, setName] = useState(username || "");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        navigate("/login");
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch("http://localhost:3000/update", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + localStorage.getItem("token")
                },
                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            });

            const data = await response.json();

            alert(data.message);

            if (response.ok) {
                localStorage.setItem("username", name);
                setShow(false);
            }

        } catch (error) {
            console.log(error);
            alert("Something went wrong");
        }
    };

    const handleDelete = async () => {
        const confirmDelete = window.confirm("Are you sure you want to delete your account?");

        if (!confirmDelete) {
            return;
        }

        try {
            const token = localStorage.getItem("token");

            console.log("Token:", token);
            const response = await fetch("http://localhost:3000/delete", {
                method: "DELETE",
                headers: {
                    Authorization: "Bearer " + token
                }
            });

            const data = await response.json();

            alert(data.message);

            if (response.ok && data.message === "User Deleted Successfully") {
                localStorage.removeItem("token");
                localStorage.removeItem("username");
                navigate("/register");
            }

        } catch (error) {
            console.log(error);
        }
    };


    return (
        <div className="flex flex-col items-center justify-center min-h-screen">

            <h1 className="text-7xl font-bold text-purple-700">
                Welcome  {username} !!
            </h1>
            <div className="flex flex-row gap-10 mt-10">
                <button
                    onClick={() => setShow(true)}
                    className="bg-green-600 text-white px-5 py-2 rounded mt-5"
                >
                    Update
                </button>

                <button
                    onClick={handleDelete}
                    className="bg-red-600 text-white px-5 py-2 rounded mt-5 " >
                    Delete Account
                </button>
            </div>

            {show && (
                <form onSubmit={handleUpdate} className="border p-5 rounded mt-5">

                    <h2 className="text-xl font-bold mb-3">
                        Update Profile
                    </h2>

                    <input
                        type="text"
                        placeholder="Enter Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="border p-2 rounded mb-3 w-full"
                        required />
                    <input
                        type="email"
                        placeholder="Enter Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="border p-2 rounded mb-3 w-full"
                        required />
                    <input
                        type="password"
                        placeholder="Enter New Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="border p-2 rounded mb-3 w-full"
                        required  />
                    <div className="flex gap-10">
                        <button
                            type="submit"
                            className="bg-green-600 text-white px-4 py-2 rounded" >
                            Save Changes
                        </button>
                        <button
                            type="button"
                            onClick={() => setShow(false)}
                            className="bg-gray-500 text-white px-4 py-2 rounded ml-2" >
                            Close
                        </button>
                    </div>
                </form>
            )}
            <button
                onClick={handleLogout}
                className="bg-purple-600 text-white px-5 py-2 rounded mt-5">
                Logout
            </button>
        </div>
    );
}

export default Dashboard;
