import React, { useState, useEffect } from "react";
import CommonDropText from "../../components/CommonDropText";
import { FormGroup, Label, Button, Form } from "reactstrap";
import "../../assets/css/common.css";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import { toast } from "react-toastify";
import Logo from "../../components/Logo";
import "react-phone-number-input/style.css";
import PhoneInput from "react-phone-number-input";
import Cookies from "js-cookie";
import { useLoggedInUser } from "../../config/zStore";
import ButtonLoader from "../../components/common/buttonLoader";
import { useSignUpGoogleQuery, useSignUpQuery } from "../../hooks/authQueries";
import banner from '../../assets/images/banner.png'

const Signup = (props) => {
  const navigate = useNavigate();
  const [phone, setPhone] = useState();
  const [error, setError] = useState(false);
  const [isMatch, setIsMatch] = useState(false);
  const [rollSelect, setRollSelect] = useState("Client");
  const [rollOpen, setRollOpen] = useState(false);
  const [signInData, setSignInData] = useState();
  const { updateUserData } = useLoggedInUser()
  const { mutate: simpleSignUp, isPending: creatigAcc, isError, error: simpleSignUpError } = useSignUpQuery();
  const { mutate: googleSignUp, isPending: creatigAccbyGoogle, isgoogleError, error: googleSignUpError } = useSignUpGoogleQuery();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNo: phone,
  });
  
  useEffect(() => {
    const signInWithGoogle = JSON.parse(
      localStorage.getItem("signInWithGoogle")
    );
    setSignInData(signInWithGoogle);
  }, []);
  
  const googleSignData = {
    firstName: signInData?.given_name,
    lastName: signInData?.family_name,
    email: signInData?.email,
  };

  const handleOnChangeFunction = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setIsMatch(false);
  };
  
  const { firstName, lastName, email, password, confirmPassword, roll } = formData;

  const FormRegisterData = { ...formData, rollSelect };
  const GoogleRegisterData = { ...googleSignData, rollSelect };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    const fieldError = rollSelect === "Select" || firstName === "" || lastName === "" || email === "" || phone === "" || password === "" || confirmPassword === ""
    if (fieldError) {
      setError(true);
      return
    } else if (password !== confirmPassword) {
      setError(true);
      setIsMatch(true);
      toast.error('Confirm Password does not match!')
      return
    } else {
      try {
        setError(false);
        simpleSignUp({ ...FormRegisterData, phone: phone }, {
          onSuccess: (res) => {
            if (res.status === 200) {
              toast.success("You Are Registered Successfully");
              navigate("/");
            } else {
              toast.error("This Email is Already Exists");
            }
          },
          onError: (error) => {
            console.log(error);
            toast.error("Something went Wrong");
          }
        })
      } catch (error) {
        console.log(error);
        toast.error("Something went Wrong");
      }
    }
  };

  const handleSignInwithGoogleFunction = async (e) => {
    e.preventDefault();
    const fieldError = phone === "" || roll === "select";
    if (fieldError) {
      setError(true);
      return
    } else {
      setError(false);
      googleSignUp({ ...GoogleRegisterData, phone: phone, googleToken : signInData.googleToken }, {
        onSuccess: (response) => {
          if (response.status === 200) {
            Cookies.set('userKeys', JSON.stringify({ userToken: response.data.token }))
            Cookies.set("currentUser", JSON.stringify(response.data.User))
            updateUserData(response.data.User)
            toast.success("You Are Registered Successfully");
            navigate("/profile");
          } else {
            toast.error("Something went wrong");
          }
        },
        onError: (error) => {
          toast.error("Something went wrong");
        }
      })
    }
  };
  
  const signin = () => {
    navigate("/");
  };
  
  const handlePhoneNo = (e) => {
    setPhone(e);
  };

  return (
    <>
      <style jsx>{`
        .signup-container {
          background: linear-gradient(135deg, #f8f4f0 0%, #ffffff 100%);
          min-height: 100vh;
          position: relative;
          overflow: hidden;
        }
        
        .signup-container::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -20%;
          width: 40%;
          height: 200%;
          background: linear-gradient(45deg, rgba(102, 109, 255, 0.1), rgba(102, 109, 255, 0.15));
          transform: rotate(-15deg);
          z-index: 0;
        }

        .signup-form-container {
          position: relative;
          z-index: 2;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
          margin: 20px;
          padding: 40px;
          animation: slideInRight 0.8s ease-out;
          // max-height: 100vh;
          // overflow-y: auto;
        }

        .image-container {
          position: fixed;
          width: 42%;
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

        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(50px); }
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
          margin-bottom: 30px;
          text-align: center;
        }

        .main-heading {
          color: #2c3e50;
          font-size: 2.8rem;
          font-weight: 700;
          margin-bottom: 15px;
          line-height: 1.2;
        }

        .sub-headline {
          color: #7f8c8d;
          font-size: 1.2rem;
          margin-bottom: 20px;
          line-height: 1.5;
          font-weight: 400;
        }

        .feature-highlights {
          display: flex;
          gap: 15px;
          margin-top: 25px;
          flex-wrap: wrap;
          justify-content: center;
        }

        .feature-item {
          display: flex;
          align-items: center;
          background: linear-gradient(135deg, #fff, #f8f9fa);
          padding: 10px 18px;
          border-radius: 25px;
          box-shadow: 0 3px 15px rgba(0, 0, 0, 0.08);
          font-size: 0.9rem;
          color: #555;
          border: 1px solid rgba(102, 109, 255, 0.2);
          transition: all 0.3s ease;
        }

        .feature-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 20px rgba(102, 109, 255, 0.15);
        }

        .feature-icon {
          margin-right: 8px;
          font-size: 1.2rem;
        }

        .form-section {
          animation: fadeInUp 0.8s ease-out 0.6s both;
          margin-top: 40px;
        }

        .form-row {
          display: flex;
          gap: 20px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .form-column {
          flex: 1;
          min-width: 250px;
        }

        .enhanced-input-group {
          margin-bottom: 20px;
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

        .phone-input-container {
          width: 100%;
        }

        .phone-input-container .PhoneInput {
          border: 2px solid #e9ecef;
          border-radius: 12px;
          padding: 3px 15px;
          transition: all 0.3s ease;
        }

        .phone-input-container .PhoneInput:focus-within {
          border-color: #666DFF;
          box-shadow: 0 0 0 3px rgba(102, 109, 255, 0.15);
          transform: translateY(-2px);
        }

        .phone-input-container .PhoneInput.error {
          border-color: #e74c3c;
          box-shadow: 0 0 0 3px rgba(231, 76, 60, 0.1);
        }

        .phone-input-container .PhoneInputInput {
          border: none;
          outline: none;
          padding: 12px 5px;
          font-size: 1rem;
        }

        .terms-section {
          margin: 25px 0;
          padding: 20px;
          background: linear-gradient(135deg, #f8f9fa, #ffffff);
          border-radius: 12px;
          border: 1px solid rgba(102, 109, 255, 0.1);
        }

        .terms-text {
          color: #7f8c8d;
          font-size: 0.9rem;
          margin: 0;
          text-align: center;
        }

        .terms-link {
          color: #666DFF;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.3s ease;
        }

        .terms-link:hover {
          color: #4A54E6;
          text-decoration: underline;
        }

        .enhanced-submit-btn {
          width: 100%;
          padding: 16px;
          background: linear-gradient(135deg, #666DFF, #4A54E6);
          border: none;
          border-radius: 12px;
          color: white;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-bottom: 25px;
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

        .signin-section {
          text-align: center;
          margin-top: 6px;
          padding-top: 6px;
          border-top: 1px solid #e9ecef;
        }

        .signin-text {
          color: #7f8c8d;
          margin-bottom: 0;
          font-size: 1rem;
        }

        .signin-link {
          color: #666DFF;
          font-weight: 600;
          cursor: pointer;
          margin-left: 5px;
          transition: color 0.3s ease;
        }

        .signin-link:hover {
          color: #4A54E6;
        }

        .professional-badge {
          display: inline-flex;
          align-items: center;
          background: linear-gradient(135deg, #666DFF, #4A54E6);
          color: white;
          padding: 6px 15px;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
          margin-bottom: 20px;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        .security-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 10px;
          padding: 8px 12px;
          background: rgba(40, 167, 69, 0.1);
          border-radius: 8px;
          border-left: 3px solid #28a745;
        }

        .security-text {
          color: #28a745;
          font-size: 0.85rem;
          font-weight: 500;
          margin: 0;
        }

        @media (max-width: 768px) {
          .signup-form-container {
            margin: 10px;
            padding: 30px 20px;
          }
          
          .main-heading {
            font-size: 2.2rem;
          }
          
          .feature-highlights {
            justify-content: center;
          }
          
          .form-row {
            flex-direction: column;
            gap: 0;
          }
          
          .form-column {
            min-width: 100%;
          }
        }
      `}</style>

      <div className="signup-container">
        <div className="row" style={{ maxWidth: "100%", minHeight: '100vh', margin: 0 }}>
          <div className="col-xl-5 col-lg-5 col-md-5 hide_img">
            <div className="image-container">
              <div className="image-overlay"></div>
              <img className="banner-image hide_img" src={banner} alt="Wedding Photography" />
            </div>
          </div>

          <div className="col-xl-7 col-lg-7 col-md-7 col-sm-12">
            <div className="signup-form-container">
              <div className="logo-section">
                <Logo />
                <h1 className="brand-title">CaptureTrack</h1>
              </div>

              <div className="welcome-section">
                {/* <div className="professional-badge">
                  ✨ Professional Wedding Management Platform
                </div> */}
                {/* <h4 className="main-heading">
                  Join CaptureTrack Today
                </h4> */}
                <p className="sub-headline">
                  Start your journey with the most trusted wedding photography management platform
                </p>
                <div className="feature-highlights">
                  <div className="feature-item">
                    <span className="feature-icon">🎯</span>
                    Smart Event Planning
                  </div>
                  <div className="feature-item">
                    <span className="feature-icon">👥</span>
                    Team Coordination
                  </div>
                  <div className="feature-item">
                    <span className="feature-icon">📱</span>
                    Mobile Ready
                  </div>
                  <div className="feature-item">
                    <span className="feature-icon">🔒</span>
                    Secure & Private
                  </div>
                </div>
              </div>

              <div className="form-section">
                <Form onSubmit={props.signInWithGoogle === true ? handleSignInwithGoogleFunction : handleSubmitForm}>
                  <div className="form-row">
                    <div className="form-column">
                      <div className="enhanced-input-group">
                        <label className="input-label">First Name</label>
                        <input
                          className={`enhanced-input ${error && firstName.length < 1 ? 'error' : ''}`}
                          type="text"
                          placeholder="Enter your first name"
                          name="firstName"
                          onChange={handleOnChangeFunction}
                          value={props.signInWithGoogle ? signInData?.given_name : firstName}
                        />
                      </div>
                    </div>

                    <div className="form-column">
                      <div className="enhanced-input-group">
                        <label className="input-label">Last Name</label>
                        <input
                          className={`enhanced-input ${error && lastName.length < 1 ? 'error' : ''}`}
                          type="text"
                          placeholder="Enter your last name"
                          name="lastName"
                          onChange={handleOnChangeFunction}
                          value={props.signInWithGoogle ? signInData?.family_name : lastName}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-column">
                      <div className="enhanced-input-group">
                        <label className="input-label">Email Address</label>
                        <input
                          className={`enhanced-input ${error && email.length < 1 ? 'error' : ''}`}
                          type="email"
                          placeholder="Enter your email address"
                          name="email"
                          pattern="[^ @]*@[^ @]*"
                          onChange={handleOnChangeFunction}
                          value={props.signInWithGoogle ? signInData?.email : email}
                        />
                      </div>
                    </div>

                    <div className="form-column">
                      <div className="enhanced-input-group">
                        <label className="input-label">Phone Number</label>
                        <div className={`phone-input-container ${error && !phone ? 'error' : ''}`}>
                          <PhoneInput
                            defaultCountry="IN"
                            placeholder="Enter phone number"
                            name="phoneNo"
                            onChange={handlePhoneNo}
                            value={phone}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {!props.signInWithGoogle && (
                    <div className="form-row">
                      <div className="form-column">
                        <div className="enhanced-input-group">
                          <label className="input-label">Password</label>
                          <input
                            className={`enhanced-input ${(isMatch || (error && password.length < 1)) ? 'error' : ''}`}
                            type="password"
                            placeholder="Create a strong password"
                            name="password"
                            onChange={handleOnChangeFunction}
                            value={password}
                          />
                        </div>
                      </div>

                      <div className="form-column">
                        <div className="enhanced-input-group">
                          <label className="input-label">Confirm Password</label>
                          <input
                            className={`enhanced-input ${(isMatch || (error && confirmPassword.length < 1)) ? 'error' : ''}`}
                            type="password"
                            placeholder="Confirm your password"
                            name="confirmPassword"
                            onChange={handleOnChangeFunction}
                            value={confirmPassword}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* <div className="security-indicator">
                    <span>🛡️</span>
                    <p className="security-text">
                      Your data is protected with enterprise-grade security
                    </p>
                  </div> */}

                  {/* <div className="terms-section">
                    <p className="terms-text">
                      By creating an account, you agree to our{' '}
                      <a href="#" className="terms-link">Terms of Service</a>
                      {' '}and{' '}
                      <a href="#" className="terms-link">Privacy Policy</a>
                    </p>
                  </div> */}

                  <button type="submit" className="enhanced-submit-btn">
                    {creatigAcc || creatigAccbyGoogle ? (
                      <ButtonLoader />
                    ) : (
                      "Create Your Account"
                    )}
                  </button>
                </Form>

                <div className="signin-section">
                  <span className="signin-text">Already have an account?</span>
                  <span className="signin-link" onClick={signin}>
                    Sign in here
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Signup;