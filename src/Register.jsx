
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [isOTPSent, setIsOTPSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:3000/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          password
        })
      });

      const data = await response.json();

      alert(data.message);

      if (response.ok && data.message.includes("OTP sent")) {
        setIsOTPSent(true);
      }

    } catch (error) {
      console.log(error);
      alert("Something went wrong");
    }
  };

  const handleVerifyOTP = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("http://localhost:3000/verifyOTP", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        otp
      })
    });

    const data = await response.json();

    alert(data.message);
   if (data.message === "Email Verified Successfully") {
      navigate("/login");
    }

  } catch (error) {
    console.log(error);
    alert("Something went wrong");
  }
};

  let displayForm;
if (isVerified) {
  displayForm = (
    <div>
      <h2 className="text-xl font-bold text-center mb-3">
        Login
      </h2>

      <p className="text-center text-green-600">
        Email Verified Successfully!
      </p>
    </div>
  );
}
  else if (!isOTPSent) {
    displayForm = (
      <form onSubmit={handleRegister}>

        <div className="mb-4">
          <label className="block mb-2 font-semibold">
            Name
          </label>

          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 font-semibold">
            Email
          </label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block mb-2 font-semibold">
            Password
          </label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div className="flex justify-center">
          <button
            type="submit"
            className="bg-purple-600 text-white px-6 py-2 rounded hover:bg-purple-700"
          >
            Register
          </button>
        </div>

      </form>
    );
  } else {
    displayForm = (
  <form onSubmit={handleVerifyOTP}>

    <h2 className="text-xl font-bold text-center mb-3">
      Verify OTP
    </h2>

    <input
      type="text"
      placeholder="Enter OTP"
      value={otp}
      onChange={(e) => setOtp(e.target.value)}
      className="w-full border p-2 rounded mb-3"
      required  />

    <div className="flex justify-center">
      <button
        type="submit"
        className="bg-purple-600 text-white px-6 py-2 rounded">
        Verify OTP
      </button>
    </div>

  </form>
);
  }

  return (
    <div className="min-h-screen bg-purple-100 flex items-center justify-center">

      <div className="bg-white w-full max-w-md p-8 rounded-lg shadow-lg">

        <h2 className="text-3xl font-bold text-purple-700 text-center mb-2">
        Register
        </h2>

        {displayForm}

        <p className="text-center mt-5 text-gray-600">
          Already have an account?
          <span className="text-purple-700 font-bold ml-1 cursor-pointer" 
          onClick={() => navigate("/login")}>
            Login
          </span>
        </p>

      </div>

    </div>
  );
}

export default Register;
