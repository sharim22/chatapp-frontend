import React from "react";
import { Avatar, Stack, Typography, Card, CardContent, Divider, Button, Chip } from "@mui/material";
import {
  Face as FaceIcon,
  AlternateEmail as UserNameIcon,
  CalendarMonth as CalendarIcon,
  Edit as EditIcon,
  PhotoCamera as PhotoCameraIcon,
  Logout as LogoutIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import moment from "moment";
import { transformImage } from "../../lib/features";
import { useDispatch } from "react-redux";
import { useAsyncMutation } from "../../hooks/hook";
import {
  useUpdateMyProfileMutation,
  useUpdateMyAvatarMutation,
  useDeleteMyAccountMutation,
} from "../../redux/api/api";
import axios from "axios";
import { server } from "../../constants/config";
import { userNotExists } from "../../redux/reducers/auth";
import toast from "react-hot-toast";

const Profile = ({ user }) => {
  const dispatch = useDispatch();

  const [updateProfile] = useUpdateMyProfileMutation();
  const [updateAvatar] = useUpdateMyAvatarMutation();
  const [deleteAccount] = useDeleteMyAccountMutation();

  const handleLogout = async () => {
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

  const handleEditProfile = async () => {
    const name = prompt("Enter name", user?.name || "");
    if (name === null) return;
    const username = prompt("Enter username", user?.username || "");
    if (username === null) return;
    const bio = prompt("Enter bio", user?.bio || "");
    if (bio === null) return;
    await updateProfile({ name, username, bio });
  };

  const fileInputRef = React.useRef(null);
  const onPickAvatar = () => fileInputRef.current?.click();
  const onAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append("avatar", file);
    await updateAvatar(form);
  };

  const handleDeleteAccount = async () => {
    const ok = confirm("Delete your account? This cannot be undone.");
    if (!ok) return;
    const res = await deleteAccount();
    if (res?.data) dispatch(userNotExists());
  };

  return (
    <Card sx={{ width: "100%", background: "#ffffff", borderRadius: "12px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
      <CardContent>
        <Stack spacing={"1.25rem"} direction={"column"} alignItems={"center"}>
          <Avatar
            src={transformImage(user?.avatar?.url)}
            sx={{
              width: 140,
              height: 140,
              objectFit: "cover",
              marginBottom: "0.25rem",
              border: "4px solid #fff",
              boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
            }}
          />
          <Typography variant="h6" textAlign="center">
            {user?.name}
          </Typography>
          <Chip size="small" color="default" label={`@${user?.username || ""}`}
            icon={<UserNameIcon fontSize="small" />}
          />

          <Stack direction={"row"} spacing={1}>
            <Button size="small" startIcon={<EditIcon />} onClick={handleEditProfile} variant="contained">
              Edit
            </Button>
            <Button size="small" startIcon={<PhotoCameraIcon />} onClick={onPickAvatar} variant="outlined">
              Avatar
            </Button>
            <Button size="small" startIcon={<LogoutIcon />} onClick={handleLogout} color="warning" variant="outlined">
              Logout
            </Button>
            <Button size="small" startIcon={<DeleteIcon />} onClick={handleDeleteAccount} color="error" variant="outlined">
              Delete
            </Button>
            <input type="file" accept="image/*" style={{ display: "none" }} ref={fileInputRef} onChange={onAvatarChange} />
          </Stack>

          <Divider flexItem sx={{ opacity: 0.6 }} />

          <ProfileCard heading={"Bio"} text={user?.bio} />
          <ProfileCard heading={"Joined"} text={moment(user?.createdAt).fromNow()} Icon={<CalendarIcon />} />
        </Stack>
      </CardContent>
    </Card>
  );
};

const ProfileCard = ({ text, Icon, heading }) => (
  <Stack
    direction={"row"}
    alignItems={"center"}
    spacing={"1rem"}
    textAlign={"center"}
  >
    {Icon && Icon}

    <Stack>
      <Typography variant="body1">{text}</Typography>
      <Typography color={"text.secondary"} variant="caption">
        {heading}
      </Typography>
    </Stack>
  </Stack>
);

export default Profile;
