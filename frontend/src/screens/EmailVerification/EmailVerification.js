// import React, { useState } from "react";
// import { Button, Form } from "reactstrap";
// import Logo from "../../components/Logo";
// import { useNavigate } from "react-router-dom";
// import { useForgotPasswordQuery } from "../../hooks/authQueries";
// import ButtonLoader from "../../components/common/buttonLoader";

// const EmailVerification = () => {
//   const [userMail, setUserMail] = useState("");
//   const [error, setError] = useState();
//   const handleOnChangeFuntion = (e) => {
//     setUserMail(e.target.value);
//   };
//   const navigate = useNavigate();
//   const {
//     data: success,
//     mutate,
//     isLoading,
//     error: queryError,
//   } = useForgotPasswordQuery();

//   const handleSubmitFunction = async (e) => {
//     e.preventDefault();
//     if (!userMail) {
//       setError(true);
//     } else {
//       mutate(userMail, {
//         onSuccess: () => {
//           if (success) {
//             navigate("/");
//           }
//         },
//       });
//     }
//   };

//   return (
//     <div className="row signup_mobile_container full_view_container">
//       <div className="col-xl-5 col-lg-5 col-md-5 hide_img">
//         <div className="reset_banner_img" />
//       </div>
//       <div className="col-xl-7 col-lg-7 col-md-7 col-sm-12">
//         <div className="padding_left_signup ">
//           <div style={{ marginTop: 70 }}>
//             <Logo />
//           </div>
//           <h4 className="heading" style={{ marginTop: 50 }}>
//             Enter Your Email
//           </h4>
//           <p className="subheading" style={{ marginTop: -5 }}>
//             The Verification mail will be sent to the mailbox. Please Check it.
//           </p>
//           <Form onSubmit={handleSubmitFunction}>
//             <p className="input_lbl" style={{ marginTop: 10 }}>
//               Email
//             </p>
//             <div
//               className={
//                 error && userMail?.length < 1
//                   ? "reset_input_div border border-danger"
//                   : "reset_input_div"
//               }
//               style={{ marginTop: -10 }}
//             >
//               <input
//                 className="reset_input_field"
//                 type="email"
//                 placeholder="Enter You rEmail"
//                 name=""
//                 onChange={handleOnChangeFuntion}
//               ></input>
//             </div>
//             <Button
//               type="submit"
//               className="submit_btn"
//               style={{ marginTop: 40 }}
//             >
//               {isLoading ? <ButtonLoader /> : "Submit"}
//             </Button>
//           </Form>
//           <br />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EmailVerification;


import React, { useState } from "react";
import { Button, Form } from "reactstrap";
import Logo from "../../components/Logo";
import { useNavigate } from "react-router-dom";
import { useForgotPasswordQuery } from "../../hooks/authQueries";
import ButtonLoader from "../../components/common/buttonLoader";
import banner from '../../assets/images/banner.png'

const EmailVerification = () => {
  const [userMail, setUserMail] = useState("");
  const [error, setError] = useState();
  const handleOnChangeFuntion = (e) => {
    setUserMail(e.target.value);
  };
  const navigate = useNavigate();
  const {
    data: success,
    mutate,
    isLoading,
    error: queryError,
  } = useForgotPasswordQuery();

  const handleSubmitFunction = async (e) => {
    e.preventDefault();
    if (!userMail) {
      setError(true);
    } else {
      mutate(userMail, {
        onSuccess: () => {
          if (success) {
            navigate("/");
          }
        },
      });
    }
  };

  return (
    <>
      <style jsx>{`
        .verification-container {
          background: linear-gradient(135deg, #f8f4f0 0%, #ffffff 100%);
          min-height: 100vh;
          position: relative;
          overflow: hidden;
        }
        
        .verification-container::before {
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

        .verification-form-container {
          position: relative;
          z-index: 2;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
          margin: 20px;
          padding: 40px;
          animation: slideInLeft 0.8s ease-out;
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-height: calc(100vh - 40px);
        }

        .image-container {
          position: fixed;
          right: 0;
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
          text-align: center;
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

        .verification-icon {
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, #666DFF, #4A54E6);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
          animation: pulse 2s ease-in-out infinite;
        }

        .verification-icon::before {
          content: '✉';
          font-size: 2.5rem;
          color: white;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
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

        .back-to-login {
          text-align: center;
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #e9ecef;
        }

        .back-text {
          color: #7f8c8d;
          margin-bottom: 0;
        }

        .back-link {
          color: #666DFF;
          font-weight: 600;
          cursor: pointer;
          margin-left: 5px;
          transition: color 0.3s ease;
        }

        .back-link:hover {
          color: #4A54E6;
        }

        .feature-highlights {
          display: flex;
          gap: 15px;
          margin-top: 20px;
          flex-wrap: wrap;
          justify-content: center;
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

        @media (max-width: 768px) {
          .verification-form-container {
            margin: 10px;
            padding: 30px 20px;
            min-height: calc(100vh - 20px);
          }
          
          .main-heading {
            font-size: 2rem;
          }
          
          .image-container {
            display: none;
          }
          
          .brand-title {
            font-size: 2.2rem;
          }
        }

        @media (max-width: 992px) {
          .image-container {
            display: none;
          }
        }
      `}</style>

      <div className="verification-container">
        <div className="row" style={{ maxWidth: "100%", minHeight: '100vh', margin: 0 }}>
          <div className="col-xl-6 col-lg-6 col-md-6 col-sm-12">
            <div className="verification-form-container">
              <div className="logo-section">
                <Logo />
                <h1 className="brand-title">CaptureTrack</h1>
              </div>

              <div className="welcome-section">
                {/* <div className="verification-icon"></div> */}
                <h4 className="main-heading">
                  Verify Your Email
                </h4>
                <p className="sub-headline">
                  Enter your email address and we'll send you further instructions to reset your password.
                </p>
                {/* <div className="feature-highlights">
                  <div className="feature-item">
                    <span className="feature-icon">🔒</span>
                    Secure Process
                  </div>
                  <div className="feature-item">
                    <span className="feature-icon">⚡</span>
                    Quick Recovery
                  </div>
                  <div className="feature-item">
                    <span className="feature-icon">📧</span>
                    Email Verification
                  </div>
                </div> */}
              </div>

              <div className="form-section">
                <Form onSubmit={handleSubmitFunction}>
                  <div className="enhanced-input-group">
                    <label className="input-label">Email Address</label>
                    <input
                      className={`enhanced-input ${(error && userMail?.length < 1) ? 'error' : ''}`}
                      type="email"
                      placeholder="Enter your email address"
                      onChange={handleOnChangeFuntion}
                      value={userMail}
                      name="email"
                    />
                  </div>

                  <button type="submit" className="enhanced-submit-btn">
                    {isLoading ? <ButtonLoader /> : "Send Verification Link"}
                  </button>
                </Form>

                <div className="back-to-login">
                  <span className="back-text">Remember your password?</span>
                  <span className="back-link" onClick={() => navigate("/")}>
                    Back to Sign In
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

export default EmailVerification;