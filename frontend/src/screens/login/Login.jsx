import React, { useState } from "react";
import { Button, Form } from "reactstrap";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import Logo from "../../components/Logo";
import { useGoogleLogin } from "@react-oauth/google";
import Cookies from "js-cookie";
import { checkExistEmail } from "../../API/userApi";
import axios from "axios";
import { signIn, useSignInQuery } from "../../hooks/authQueries";
import { toast } from "react-toastify";
import { useLoggedInUser } from "../../config/zStore";
import ButtonLoader from "../../components/common/buttonLoader";
import { useMutation } from "@tanstack/react-query";
import banner from '../../assets/images/banner.png'

const Login = () => {
  const navigate = useNavigate();
  const [inputData, setInputData] = useState({ email: "", password: "" });
  const { email, password } = inputData;
  const { updateUserData } = useLoggedInUser()
  const { mutate, isPending } = useMutation({
    mutationFn: signIn,
    onSuccess: (data) => {
      console.log(data);

      Cookies.set("userKeys", JSON.stringify({ userToken: data?.token }))
      updateUserData(data.user)
      Cookies.set("currentUser", JSON.stringify(data.user))
      toast.success("Logged in successfully!");
      navigate("/profile/info");
    },
    onError: (error) => {
      console.log(error);

      if (error.response.status === 403) {
        toast.error(error.response.data.message)
      } else {
        toast.error("Invalid credentials");
      }
    },

  });
  const [fieldError, setFieldError] = useState(false)
  const [remember, setRemember] = useState(false)
  const handleOnChange = (e) => {
    const { name, value } = e.target;
    setInputData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitForm = (e) => {
    e?.preventDefault();
    const noField = !email || !password
    if (noField) {
      setFieldError(true)

      return;
    }
    console.log('mutatijng');

    mutate({ ...inputData, remember });
  }

  const signup = () => navigate("sign-up");
  const loginByGoogle = useGoogleLogin({
    scope: 'https://www.googleapis.com/auth/calendar.events',
    onSuccess: async (tokenResponse) => {
      try {
        const res = await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });
        const accountExist = await checkExistEmail(res.data.email);
        if (res.status === 200) {
          if (accountExist?.email && accountExist.googleConnected) {
            updateUserData(accountExist)
            Cookies.set("currentUser", JSON.stringify(accountExist))
            toast.success("Logged in successfully!");
            navigate("/profile");
          } else {
            localStorage.setItem("signInWithGoogle", JSON.stringify({ ...res.data, googleToken: tokenResponse.access_token }));

            navigate("/signIn-with-google");
          }
        }
      } catch (error) {
        toast.error("Google login failed. Please try again.");
      }
    },
    onError: () => {
      toast.error("Google login was unsuccessful.");
    },
  });

  return (
    <>
      <style jsx>{`
        .login-container {
          background: linear-gradient(135deg, #f8f4f0 0%, #ffffff 100%);
          min-height: 100vh;
          position: relative;
          overflow: hidden;
        }
        
        .login-container::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -20%;
          width: 40%;
          height: 200%;
          background: linear-gradient(45deg, rgba(102, 109, 255, 0.1), rgba(102, 109, 255, 0.15));
          transform: rotate(15deg);
          z-index: 0;
        }

        .login-form-container {
          position: relative;
          z-index: 2;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
          margin: 20px;
          padding: 40px;
          animation: slideInLeft 0.8s ease-out;
          
        }

        .image-container {
          position: fixed;
          width: 50%;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px;
          min-height: 100vh;
          height: auto;
        }

        .image-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(45deg, rgba(102, 109, 255, 0.2), rgba(102, 109, 255, 0.1));
          border-radius: 20px;
          backdrop-filter: blur(5px);
        }

        .banner-image {
          max-width: 85%;
          max-height: 80vh;
          width: auto;
          height: auto;
          border-radius: 20px;
          box-shadow: 0 15px 50px rgba(0, 0, 0, 0.2);
          animation: float 3s ease-in-out infinite;
          position: relative;
          z-index: 2;
          object-fit: cover;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }

        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-50px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .logo-section {
          animation: fadeInUp 0.8s ease-out 0.2s both;
          text-align: center;
          margin-bottom: 30px;
        }

        .brand-title {
          background: linear-gradient(135deg, #666DFF, #4A54E6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          font-size: 2.8rem;
          font-weight: 800;
          margin-top: 20px;
          letter-spacing: -0.03em;
          font-family: 'Segoe UI', 'Roboto', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          text-shadow: 0 2px 20px rgba(102, 109, 255, 0.3);
          position: relative;
        }

        .brand-title::after {
          content: '';
          position: absolute;
          bottom: -5px;
          left: 50%;
          transform: translateX(-50%);
          width: 60px;
          height: 3px;
          background: linear-gradient(135deg, #666DFF, #4A54E6);
          border-radius: 2px;
        }

        .welcome-section {
          animation: fadeInUp 0.8s ease-out 0.4s both;
          margin-bottom: 40px;
        }

        .main-heading {
          color: #2c3e50;
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 10px;
          line-height: 1.2;
        }

        .sub-headline {
          color: #7f8c8d;
          font-size: 1.1rem;
          margin-bottom: 15px;
          line-height: 1.4;
        }

        .feature-highlights {
          display: flex;
          gap: 20px;
          margin-top: 20px;
          flex-wrap: wrap;
        }

        .feature-item {
          display: flex;
          align-items: center;
          background: linear-gradient(135deg, #fff, #f8f9fa);
          padding: 8px 15px;
          border-radius: 25px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
          font-size: 0.9rem;
          color: #555;
          border: 1px solid rgba(102, 109, 255, 0.2);
        }

        .feature-icon {
          margin-right: 8px;
          font-size: 1.1rem;
        }

        .form-section {
          animation: fadeInUp 0.8s ease-out 0.6s both;
        }

        .enhanced-input-group {
          margin-bottom: 25px;
          position: relative;
        }

        .input-label {
          color: #2c3e50;
          font-weight: 600;
          margin-bottom: 8px;
          display: block;
          font-size: 0.95rem;
        }

        .enhanced-input {
          width: 100%;
          padding: 15px 20px;
          border: 2px solid #e9ecef;
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.3s ease;
          background: #fff;
          position: relative;
        }

        .enhanced-input:focus {
          outline: none;
          border-color: #666DFF;
          box-shadow: 0 0 0 3px rgba(102, 109, 255, 0.15);
          transform: translateY(-2px);
        }

        .enhanced-input.error {
          border-color: #e74c3c;
          box-shadow: 0 0 0 3px rgba(231, 76, 60, 0.1);
        }

        .form-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 20px 0;
          flex-wrap: wrap;
          gap: 15px;
        }

        .forgot-password-btn {
          background: none;
          border: none;
          color: #666DFF;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .forgot-password-btn:hover {
          color: #4A54E6;
          text-decoration: underline;
        }

        .remember-me {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #555;
          font-size: 0.95rem;
        }

        .custom-checkbox {
          width: 18px;
          height: 18px;
          accent-color: #666DFF;
          cursor: pointer;
        }

        .enhanced-submit-btn {
          width: 100%;
          padding: 15px;
          background: linear-gradient(135deg, #666DFF, #4A54E6);
          border: none;
          border-radius: 12px;
          color: white;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-bottom: 20px;
          position: relative;
          overflow: hidden;
        }

        .enhanced-submit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(102, 109, 255, 0.4);
        }

        .enhanced-submit-btn:active {
          transform: translateY(0);
        }

        .google-btn {
          width: 100%;
          padding: 15px;
          background: #fff;
          border: 2px solid #e9ecef;
          border-radius: 12px;
          color: #333;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }

        .google-btn:hover {
          border-color: #dadce0;
          box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
          transform: translateY(-2px);
        }

        .signup-section {
          text-align: center;
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #e9ecef;
        }

        .signup-text {
          color: #7f8c8d;
          margin-bottom: 0;
        }

        .signup-link {
          color: #666DFF;
          font-weight: 600;
          cursor: pointer;
          margin-left: 5px;
          transition: color 0.3s ease;
        }

        .signup-link:hover {
          color: #4A54E6;
        }

        @media (max-width: 768px) {
          .login-form-container {
            margin: 10px;
            padding: 30px 20px;
          }
          
          .main-heading {
            font-size: 2rem;
          }
          
          .feature-highlights {
            justify-content: center;
          }
          
          .form-options {
            flex-direction: column;
            align-items: stretch;
          }
        }
      `}</style>

      <div className="login-container">
        <div className="row" style={{ maxWidth: "100%", minHeight: '100vh', margin: 0 }}>
          <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
            <div className="login-form-container">
              <div className="logo-section">
                <Logo />
                <h1 className="brand-title">CaptureTrack</h1>
              </div>

              <div className="welcome-section">
                <h4 className="main-heading">
                  Welcome back
                </h4>
                <p className="sub-headline">
                  Manage your wedding events and photography teams seamlessly
                </p>
                {/* <div className="feature-highlights">
                  <div className="feature-item">
                    <span className="feature-icon">📸</span>
                    Event Management
                  </div>
                  <div className="feature-item">
                    <span className="feature-icon">👥</span>
                    Team Assignment
                  </div>
                  <div className="feature-item">
                    <span className="feature-icon">💕</span>
                    Wedding Focused
                  </div>
                </div> */}
              </div>

              <div className="form-section">
                <Form onSubmit={handleSubmitForm}>
                  <div className="enhanced-input-group">
                    <label className="input-label">Email Address</label>
                    <input
                      className={`enhanced-input ${(fieldError && !email) ? 'error' : ''}`}
                      type="email"
                      placeholder="Enter your email address"
                      onChange={handleOnChange}
                      value={email}
                      name="email"
                    />
                  </div>

                  <div className="enhanced-input-group">
                    <label className="input-label">Password</label>
                    <input
                      className={`enhanced-input ${(fieldError && !password) ? 'error' : ''}`}
                      name="password"
                      type="password"
                      placeholder="Enter your password"
                      onChange={handleOnChange}
                      value={password}
                    />
                  </div>

                  <div className="form-options">
                    <button
                      type="button"
                      className="forgot-password-btn"
                      onClick={() => navigate("/email-verify")}
                    >
                      Forgot Password?
                    </button>
                    <label className="remember-me">
                      <input 
                        checked={remember} 
                        onChange={() => setRemember(!remember)} 
                        className="custom-checkbox" 
                        type="checkbox" 
                      />
                      Remember me
                    </label>
                  </div>

                  <button type="submit" className="enhanced-submit-btn">
                    {isPending ? <ButtonLoader /> : "Sign In to Dashboard"}
                  </button>
                </Form>

                <button
                  className="google-btn"
                  onClick={loginByGoogle}
                >
                  <img
                    alt="Google"
                    src="/images/google.png"
                    width={20}
                    height={20}
                  />
                  Continue with Google
                </button>

                <div className="signup-section">
                  <span className="signup-text">Don't have an account?</span>
                  <span className="signup-link" onClick={signup}>
                    Sign up for free
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-6 col-lg-6 col-md-6 hide_img" style={{ minHeight: '100vh' }}>
            <div className="image-container">
              <div className="image-overlay"></div>
              <img className="banner-image hide_img" src={banner} alt="Wedding Photography" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;