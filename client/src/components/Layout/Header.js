import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { message } from "antd";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";

const Header = () => {
  const [loginUser, setLoginUser] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      setLoginUser(user);
    }
  }, []);

  const logoutHandler = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem("user");
      message.success("Logout Successfully");
      navigate("/login");
    } catch (error) {
      message.error(error.message || "Logout failed");
    }
  };
  return (
    <>
      <nav className="navbar navbar-expand-lg bg-light">
        <div className="container-fluid">
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarTogglerDemo01"
            aria-controls="navbarTogglerDemo01"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="navbarTogglerDemo01">
            <Link className="navbar-brand" to="/">
              Expense Management
            </Link>
            <ul className="navbar-nav ms-auto mb-2 mb-lg-0">
              <li className="nav-item">
                {" "}
                <p className="nav-link">{loginUser && loginUser.name}</p>{" "}
              </li>
              <li className="nav-item">
                <button className="btn btn-primary" onClick={logoutHandler}>
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </>
  );
};
 export default Header;
 //src/components/Layout/Header.js
// import React, { useState } from "react";
// import { getAuth, signOut } from "firebase/auth";
// import { useNavigate } from "react-router-dom";

// const Header = () => {
//   const auth = getAuth();
//   const user = auth.currentUser;
//   const navigate = useNavigate();
//   const [signingOut, setSigningOut] = useState(false);

//   const username =
//     user?.displayName || (user?.email ? user.email.split("@")[0] : "User");

//   const avatarUrl = user?.photoURL || null;
//   const initials = username
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .slice(0, 2)
//     .toUpperCase();

//   const handleLogout = async () => {
//     try {
//       setSigningOut(true);
//       // modular signOut
//       await signOut(auth);
//       // redirect to login (adjust route as needed)
//       navigate("/login");
//     } catch (err) {
//       console.error("Sign out error:", err);
//       alert("Failed to sign out. Please try again.");
//       setSigningOut(false);
//     }
//   };

//   return (
//     <header className="d-flex justify-content-between align-items-center p-3 shadow-sm bg-white">
//       <h2 className="m-0">💰 Expense Manager</h2>

//       <div className="d-flex align-items-center">
//         {/* Avatar */}
//         {avatarUrl ? (
//           <img
//             src={avatarUrl}
//             alt="avatar"
//             style={{
//               width: "35px",
//               height: "35px",
//               borderRadius: "50%",
//               marginRight: "8px",
//             }}
//           />
//         ) : (
//           <div
//             style={{
//               width: "35px",
//               height: "35px",
//               borderRadius: "50%",
//               backgroundColor: "#007bff",
//               color: "#fff",
//               display: "flex",
//               alignItems: "center",
//               justifyContent: "center",
//               fontWeight: "bold",
//               marginRight: "8px",
//               textTransform: "uppercase",
//             }}
//           >
//             {initials}
//           </div>
//         )}

//         {/* Username */}
//         <span className="me-3 fw-bold">{username}</span>

//         {/* Logout Button */}
//         <button
//           className="btn btn-outline-danger btn-sm"
//           onClick={handleLogout}
//           disabled={signingOut}
//         >
//           {signingOut ? "Signing out..." : "Logout"}
//         </button>
//       </div>
//     </header>
//   );
// };

// export default Header;
