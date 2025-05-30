import React from "react";
import CalenderBar from "../../components/CalenderBar";
import ClientHeader from "../../components/ClientHeader";
import { Outlet } from "react-router-dom";
import { useLoggedInUser } from "../../config/zStore";

const AddClient = () => {
  const { userData: currentUser } = useLoggedInUser();
  return (
    <>
      <div className="main_content">
        <div style={{ paddingRight: "10px" }} className="CalenderViewWidth">
          <ClientHeader
            title={
              // currentUser?.rollSelect === "Client"
              //   ? "Add Booking"
              //   : "Add Client"
                "Add Booking"
               
            }
          />
          <div className="Text24Semi alignCenter">
            {currentUser?.rollSelect === "Client"
              ? "Booking Form"
              : "Client Booking Form"}{" "}
          </div>
          <div>
            <Outlet />
          </div>
        </div>
        <CalenderBar />
      </div>
    </>
  );
};
export default AddClient;
