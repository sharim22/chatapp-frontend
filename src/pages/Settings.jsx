import React, { useState, useEffect } from "react";
import AppLayout from "../components/layout/AppLayout";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Switch,
  FormControlLabel,
  Divider,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Alert,
  Snackbar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import {
  Settings as SettingsIcon,
  Notifications as NotificationsIcon,
  Security as SecurityIcon,
  Palette as PaletteIcon,
  Language as LanguageIcon,
  VolumeUp as VolumeIcon,
  Visibility as VisibilityIcon,
  Block as BlockIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
} from "@mui/icons-material";
import { useSelector, useDispatch } from "react-redux";
import { useUpdateMyProfileMutation } from "../redux/api/api";
import { userExists } from "../redux/reducers/auth";
import toast from "react-hot-toast";

const SettingsPage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [updateProfile] = useUpdateMyProfileMutation();

  // Settings states
  const [settings, setSettings] = useState({
    // Notification Settings
    messageNotifications: true,
    storyNotifications: true,
    groupNotifications: true,
    soundNotifications: true,
    vibrationNotifications: false,
    
    // Privacy Settings
    showOnlineStatus: true,
    showLastSeen: true,
    allowStoryViews: true,
    allowMessageRequests: true,
    
    // Appearance Settings
    theme: "light", // light, dark, auto
    language: "en",
    fontSize: "medium", // small, medium, large
    
    // Chat Settings
    autoDownloadMedia: true,
    showReadReceipts: true,
    showTypingIndicator: true,
    enterToSend: true,
    
    // Security Settings
    twoFactorAuth: false,
    loginAlerts: true,
  });

  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState("");
  const [tempValue, setTempValue] = useState("");

  useEffect(() => {
    // Load saved settings from localStorage or user profile
    const savedSettings = localStorage.getItem("userSettings");
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  const handleSettingChange = (setting, value) => {
    const newSettings = { ...settings, [setting]: value };
    setSettings(newSettings);
    localStorage.setItem("userSettings", JSON.stringify(newSettings));
    toast.success("Setting updated successfully!");
  };

  const handleOpenDialog = (type, currentValue = "") => {
    setDialogType(type);
    setTempValue(currentValue);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setDialogType("");
    setTempValue("");
  };

  const handleSaveDialog = () => {
    if (dialogType === "language") {
      handleSettingChange("language", tempValue);
    } else if (dialogType === "fontSize") {
      handleSettingChange("fontSize", tempValue);
    }
    handleCloseDialog();
  };

  const handleDeleteAccount = () => {
    // Implement account deletion logic
    toast.error("Account deletion feature coming soon!");
  };

  const handleExportData = () => {
    // Implement data export logic
    toast.success("Data export feature coming soon!");
  };

  const SettingSection = ({ title, icon, children }) => (
    <Card sx={{ mb: 2 }}>
      <CardHeader
        avatar={icon}
        title={title}
        titleTypographyProps={{ variant: "h6", fontWeight: "bold" }}
      />
      <Divider />
      <CardContent>{children}</CardContent>
    </Card>
  );

  const SettingItem = ({ label, description, value, onChange, type = "switch" }) => (
    <ListItem>
      <ListItemText
        primary={label}
        secondary={description}
      />
      <ListItemSecondaryAction>
        {type === "switch" ? (
          <Switch
            checked={value}
            onChange={(e) => onChange(e.target.checked)}
            color="primary"
          />
        ) : type === "button" ? (
          <Button
            variant="outlined"
            size="small"
            onClick={() => onChange()}
          >
            {value}
          </Button>
        ) : (
          <Typography variant="body2" color="text.secondary">
            {value}
          </Typography>
        )}
      </ListItemSecondaryAction>
    </ListItem>
  );

  return (
    <Box sx={{ p: 3, maxWidth: 800, mx: "auto" }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: "bold" }}>
        Settings
      </Typography>

      {/* Notification Settings */}
      <SettingSection
        title="Notifications"
        icon={<NotificationsIcon color="primary" />}
      >
        <List>
          <SettingItem
            label="Message Notifications"
            description="Get notified about new messages"
            value={settings.messageNotifications}
            onChange={(value) => handleSettingChange("messageNotifications", value)}
          />
          <SettingItem
            label="Story Notifications"
            description="Get notified about story updates"
            value={settings.storyNotifications}
            onChange={(value) => handleSettingChange("storyNotifications", value)}
          />
          <SettingItem
            label="Group Notifications"
            description="Get notified about group activities"
            value={settings.groupNotifications}
            onChange={(value) => handleSettingChange("groupNotifications", value)}
          />
          <SettingItem
            label="Sound Notifications"
            description="Play sound for notifications"
            value={settings.soundNotifications}
            onChange={(value) => handleSettingChange("soundNotifications", value)}
          />
          <SettingItem
            label="Vibration"
            description="Vibrate for notifications"
            value={settings.vibrationNotifications}
            onChange={(value) => handleSettingChange("vibrationNotifications", value)}
          />
        </List>
      </SettingSection>

      {/* Privacy Settings */}
      <SettingSection
        title="Privacy"
        icon={<VisibilityIcon color="primary" />}
      >
        <List>
          <SettingItem
            label="Show Online Status"
            description="Let others see when you're online"
            value={settings.showOnlineStatus}
            onChange={(value) => handleSettingChange("showOnlineStatus", value)}
          />
          <SettingItem
            label="Show Last Seen"
            description="Let others see when you were last active"
            value={settings.showLastSeen}
            onChange={(value) => handleSettingChange("showLastSeen", value)}
          />
          <SettingItem
            label="Allow Story Views"
            description="Let others view your stories"
            value={settings.allowStoryViews}
            onChange={(value) => handleSettingChange("allowStoryViews", value)}
          />
          <SettingItem
            label="Allow Message Requests"
            description="Allow others to send you messages"
            value={settings.allowMessageRequests}
            onChange={(value) => handleSettingChange("allowMessageRequests", value)}
          />
        </List>
      </SettingSection>

      {/* Appearance Settings */}
      <SettingSection
        title="Appearance"
        icon={<PaletteIcon color="primary" />}
      >
        <List>
          <SettingItem
            label="Theme"
            description="Choose your preferred theme"
            value={settings.theme}
            onChange={() => handleOpenDialog("theme", settings.theme)}
            type="button"
          />
          <SettingItem
            label="Language"
            description="Select your preferred language"
            value={settings.language}
            onChange={() => handleOpenDialog("language", settings.language)}
            type="button"
          />
          <SettingItem
            label="Font Size"
            description="Adjust text size"
            value={settings.fontSize}
            onChange={() => handleOpenDialog("fontSize", settings.fontSize)}
            type="button"
          />
        </List>
      </SettingSection>

      {/* Chat Settings */}
      <SettingSection
        title="Chat"
        icon={<SettingsIcon color="primary" />}
      >
        <List>
          <SettingItem
            label="Auto Download Media"
            description="Automatically download images and videos"
            value={settings.autoDownloadMedia}
            onChange={(value) => handleSettingChange("autoDownloadMedia", value)}
          />
          <SettingItem
            label="Show Read Receipts"
            description="Let others see when you've read their messages"
            value={settings.showReadReceipts}
            onChange={(value) => handleSettingChange("showReadReceipts", value)}
          />
          <SettingItem
            label="Show Typing Indicator"
            description="Show when you're typing"
            value={settings.showTypingIndicator}
            onChange={(value) => handleSettingChange("showTypingIndicator", value)}
          />
          <SettingItem
            label="Enter to Send"
            description="Press Enter to send messages"
            value={settings.enterToSend}
            onChange={(value) => handleSettingChange("enterToSend", value)}
          />
        </List>
      </SettingSection>

      {/* Security Settings */}
      <SettingSection
        title="Security"
        icon={<SecurityIcon color="primary" />}
      >
        <List>
          <SettingItem
            label="Two-Factor Authentication"
            description="Add an extra layer of security"
            value={settings.twoFactorAuth}
            onChange={(value) => handleSettingChange("twoFactorAuth", value)}
          />
          <SettingItem
            label="Login Alerts"
            description="Get notified about new logins"
            value={settings.loginAlerts}
            onChange={(value) => handleSettingChange("loginAlerts", value)}
          />
        </List>
      </SettingSection>

      {/* Data & Privacy */}
      <SettingSection
        title="Data & Privacy"
        icon={<BlockIcon color="primary" />}
      >
        <List>
          <SettingItem
            label="Export Data"
            description="Download a copy of your data"
            value="Export"
            onChange={handleExportData}
            type="button"
          />
          <SettingItem
            label="Delete Account"
            description="Permanently delete your account"
            value="Delete"
            onChange={handleDeleteAccount}
            type="button"
          />
        </List>
      </SettingSection>

      {/* Settings Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogType === "theme" && "Select Theme"}
          {dialogType === "language" && "Select Language"}
          {dialogType === "fontSize" && "Select Font Size"}
        </DialogTitle>
        <DialogContent>
          {dialogType === "theme" && (
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Theme</InputLabel>
              <Select
                value={tempValue}
                onChange={(e) => setTempValue(e.target.value)}
                label="Theme"
              >
                <MenuItem value="light">Light</MenuItem>
                <MenuItem value="dark">Dark</MenuItem>
                <MenuItem value="auto">Auto</MenuItem>
              </Select>
            </FormControl>
          )}
          {dialogType === "language" && (
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Language</InputLabel>
              <Select
                value={tempValue}
                onChange={(e) => setTempValue(e.target.value)}
                label="Language"
              >
                <MenuItem value="en">English</MenuItem>
                <MenuItem value="hi">Hindi</MenuItem>
                <MenuItem value="es">Spanish</MenuItem>
                <MenuItem value="fr">French</MenuItem>
              </Select>
            </FormControl>
          )}
          {dialogType === "fontSize" && (
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Font Size</InputLabel>
              <Select
                value={tempValue}
                onChange={(e) => setTempValue(e.target.value)}
                label="Font Size"
              >
                <MenuItem value="small">Small</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="large">Large</MenuItem>
              </Select>
            </FormControl>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSaveDialog} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AppLayout()(SettingsPage); 