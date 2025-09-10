import React, { Suspense, lazy, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

// Ant Design Components
import {
  Layout,
  Button,
  Avatar,
  Badge,
  Dropdown,
  Space,
  Typography,
  Divider,
  Tooltip,
  theme,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  TeamOutlined,
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuOutlined,
  MessageOutlined,
  SettingOutlined,
} from "@ant-design/icons";

// Redux imports
import { userNotExists } from "../../redux/reducers/auth";
import {
  setIsMobile,
  setIsNewGroup,
  setIsNotification,
  setIsSearch,
} from "../../redux/reducers/misc";
import { resetNotificationCount } from "../../redux/reducers/chat";

// Constants
import { server } from "../../constants/config";
import { orange } from "../../constants/color";

// Styles
import "./Header.css";

// Lazy loaded components
const SearchDialog = lazy(() => import("../specific/Search"));
const NotifcationDialog = lazy(() => import("../specific/Notifications"));
const NewGroupDialog = lazy(() => import("../specific/NewGroup"));

const { Header: AntHeader } = Layout;
const { Title } = Typography;

// Custom styles
const headerStyles = {
  header: {
    background: `linear-gradient(135deg, ${orange} 0%, #ff8c42 100%)`,
    padding: "0 24px",
    height: "64px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    position: "sticky",
    top: 0,
    zIndex: 1000,
  },
  leftSection: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  mobileMenuBtn: {
    color: "white",
    display: "none",
    "@media (max-width: 768px)": {
      display: "block",
    },
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  logoIcon: {
    fontSize: "24px",
    color: "white",
  },
  logoText: {
    color: "white",
    margin: 0,
    fontWeight: "bold",
    display: "none",
    "@media (min-width: 768px)": {
      display: "block",
    },
  },
  centerSection: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    "@media (max-width: 768px)": {
      display: "none",
    },
  },
  rightSection: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  actionButton: {
    color: "white",
    border: "none",
    background: "transparent",
    transition: "all 0.3s ease",
    "&:hover": {
      background: "rgba(255,255,255,0.1)",
      transform: "scale(1.05)",
    },
  },
  divider: {
    borderColor: "rgba(255,255,255,0.3)",
    margin: "0 8px",
  },
  userSection: {
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "4px 8px",
    borderRadius: "6px",
    transition: "all 0.3s ease",
    "&:hover": {
      background: "rgba(255,255,255,0.1)",
    },
  },
  userName: {
    color: "white",
    fontSize: "14px",
    fontWeight: "500",
    display: "none",
    "@media (min-width: 1024px)": {
      display: "block",
    },
  },
  avatar: {
    border: "2px solid rgba(255,255,255,0.3)",
  },
};

const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { token } = theme.useToken();

  const { isSearch, isNotification, isNewGroup } = useSelector(
    (state) => state.misc
  );
  const { notificationCount } = useSelector((state) => state.chat);
  const { user } = useSelector((state) => state.auth);

  const handleMobile = () => dispatch(setIsMobile(true));
  const openSearch = () => dispatch(setIsSearch(true));
  const openNewGroup = () => dispatch(setIsNewGroup(true));
  const openNotification = () => {
    dispatch(setIsNotification(true));
    dispatch(resetNotificationCount());
  };

  const navigateToGroup = () => navigate("/groups");
  const navigateToProfile = () => navigate("/profile");
  const navigateToSettings = () => navigate("/settings");

  const logoutHandler = async () => {
    try {
      const { data } = await axios.get(`${server}/api/v1/user/logout`, {
        withCredentials: true,
      });
      dispatch(userNotExists());
      toast.success(data.message);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    }
  };

  // User dropdown menu items (for settings and logout)
  const userMenuItems = [
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: "Settings",
      onClick: navigateToSettings,
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: logoutHandler,
      danger: true,
    },
  ];

  return (
    <>
      <AntHeader 
        style={headerStyles.header}
        className="header-animate gradient-animate"
      >
        {/* Left Section - Logo and Mobile Menu */}
        <div style={headerStyles.leftSection}>
          {/* Mobile Menu Button */}
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={handleMobile}
            className="mobile-menu-btn"
          />

          {/* Logo */}
          <div style={headerStyles.logo}>
            <MessageOutlined style={headerStyles.logoIcon} />
            <Title level={4} className="logo-text">
              
            </Title>
          </div>
        </div>

        {/* Right Section - Actions and User */}
        <div style={headerStyles.rightSection}>
          {/* Action Buttons */}
          <Space size="small">
            <Tooltip title="Search">
              <Button
                type="text"
                icon={<SearchOutlined />}
                onClick={openSearch}
                style={headerStyles.actionButton}
              />
            </Tooltip>

            <Tooltip title="New Group">
              <Button
                type="text"
                icon={<PlusOutlined />}
                onClick={openNewGroup}
                style={headerStyles.actionButton}
              />
            </Tooltip>

            <Tooltip title="Manage Groups">
              <Button
                type="text"
                icon={<TeamOutlined />}
                onClick={navigateToGroup}
                style={headerStyles.actionButton}
              />
            </Tooltip>

            <Tooltip title="Notifications">
              <Badge count={notificationCount} size="small">
                <Button
                  type="text"
                  icon={<BellOutlined />}
                  onClick={openNotification}
                  style={headerStyles.actionButton}
                />
              </Badge>
            </Tooltip>
          </Space>

          <Divider type="vertical" style={headerStyles.divider} />

          {/* User Profile - Direct click to profile */}
          <div 
            style={headerStyles.userSection}
            onClick={navigateToProfile}
            title="Click to go to Profile"
          >
            <Avatar
              size="small"
              src={user?.avatar?.url}
              icon={<UserOutlined />}
              style={headerStyles.avatar}
            />
            <span className="user-name">
              {user?.name}
            </span>
          </div>

          {/* Settings and Logout Dropdown */}
          <Dropdown
            menu={{ items: userMenuItems }}
            placement="bottomRight"
            trigger={["click"]}
          >
            <Button
              type="text"
              icon={<SettingOutlined />}
              style={headerStyles.actionButton}
              title="Settings & Logout"
            />
          </Dropdown>
        </div>
      </AntHeader>

      {/* Dialogs */}
      {isSearch && (
        <Suspense fallback={<div>Loading...</div>}>
          <SearchDialog />
        </Suspense>
      )}

      {isNotification && (
        <Suspense fallback={<div>Loading...</div>}>
          <NotifcationDialog />
        </Suspense>
      )}

      {isNewGroup && (
        <Suspense fallback={<div>Loading...</div>}>
          <NewGroupDialog />
        </Suspense>
      )}
    </>
  );
};

export default Header;
