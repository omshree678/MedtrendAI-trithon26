import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

function LoginSignup() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
  e.preventDefault();

  const url = isLogin
    ? "http://127.0.0.1:5000/login"
    : "http://127.0.0.1:5000/signup";

  const body = {
    username: email,
    password: password
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  const data = await res.json();

  if (res.ok) {
    alert(data.message);

    // ✅ SAVE USER
    localStorage.setItem("username", data.username || email);

    navigate("/");
  } else {
    alert(data.error);
  }
};

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundImage: "url('/assets/medical-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "'Poppins', sans-serif"
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        style={{
          background: "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(12px)",
          padding: "40px",
          borderRadius: "25px",
          width: "400px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", gap: "20px", marginBottom: "30px" }}>
          <motion.h4
            onClick={() => setIsLogin(true)}
            style={{ cursor: "pointer", borderBottom: isLogin ? "3px solid #0f69ff" : "none", paddingBottom: "5px" }}
            whileHover={{ scale: 1.1 }}
          >
            Login
          </motion.h4>
          <motion.h4
            onClick={() => setIsLogin(false)}
            style={{ cursor: "pointer", borderBottom: !isLogin ? "3px solid #0f69ff" : "none", paddingBottom: "5px" }}
            whileHover={{ scale: 1.1 }}
          >
            Signup
          </motion.h4>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
              <label style={{ fontWeight: "500" }}>Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Enter your full name"
                style={{
                  width: "100%",
                  padding: "10px",
                  marginBottom: "15px",
                  borderRadius: "10px",
                  border: "1px solid #ccc"
                }}
              />
            </motion.div>
          )}

          <label style={{ fontWeight: "500" }}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Enter your email"
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "15px",
              borderRadius: "10px",
              border: "1px solid #ccc"
            }}
          />

          <label style={{ fontWeight: "500" }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter your password"
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "20px",
              borderRadius: "10px",
              border: "1px solid #ccc"
            }}
          />

          <motion.button
            type="submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "12px",
              border: "none",
              backgroundColor: "#0f69ff",
              color: "#fff",
              fontWeight: "600",
              fontSize: "16px",
              cursor: "pointer"
            }}
          >
            {isLogin ? "Login" : "Signup"}
          </motion.button>
        </form>

        <p style={{ marginTop: "15px", fontSize: "14px", textAlign: "center", color: "#555" }}>
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <span
            style={{ color: "#0f69ff", cursor: "pointer", fontWeight: "600" }}
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "Signup" : "Login"}
          </span>
        </p>
      </motion.div>
    </div>
  );
}

export default LoginSignup;