import { Search, Bell, ChevronDown } from "lucide-react";
import "../styles/Header.css";

const Header = () => {
  return (
    <header className="header">

      <div className="header-title">
        <h2>Dashboard</h2>
        <p>Welcome back! Ready to make today productive?</p>
      </div>

      <div className="header-actions">

        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search anything..."
          />
        </div>

        <button className="notification-btn">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="profile">
          <div className="profile-avatar">S</div>

          <div className="profile-info">
            <h4>Student</h4>
            <p>My Account</p>
          </div>

          <ChevronDown size={16} />
        </div>

      </div>

    </header>
  );
};

export default Header;