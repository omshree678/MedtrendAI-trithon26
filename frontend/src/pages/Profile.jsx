import React, { useState } from "react";

function Profile() {

  const [isLogin, setIsLogin] = useState(true); // toggle between login & signup

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isLogin) {
      alert(`Logging in with Email: ${formData.email}`);
    } else {
      alert(`Signing up ${formData.name} with Email: ${formData.email}`);
    }
  };

  return (
    <div className="container mt-5" style={{ maxWidth: "450px" }}>

      <div className="card shadow-lg p-4">

        <h3 className="text-center mb-4">
          {isLogin ? "Login" : "Sign Up"}
        </h3>

        <form onSubmit={handleSubmit}>

          {!isLogin && (
            <div className="mb-3">
              <label className="form-label">Name</label>
              <input
                type="text"
                name="name"
                className="form-control"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn btn-success w-100 mb-3">
            {isLogin ? "Login" : "Sign Up"}
          </button>

        </form>

        <div className="text-center">
          <span>
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          </span>
          <button
            className="btn btn-link p-0"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "Sign Up" : "Login"}
          </button>
        </div>

      </div>

    </div>
  );
}

export default Profile;