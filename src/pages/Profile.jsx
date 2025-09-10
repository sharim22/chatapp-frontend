import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  Stack,
  TextField,
  IconButton,
  Typography,
} from "@mui/material";
import { ArrowBack, Logout } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  useUpdateMyAvatarMutation,
  useUpdateMyProfileMutation,
} from "../redux/api/api";
import { userExists, userNotExists } from "../redux/reducers/auth";
import { transformImage } from "../lib/features";
import axios from "axios";
import { server } from "../constants/config";
import toast from "react-hot-toast";

const ProfilePage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");

  const [avatarPreview, setAvatarPreview] = useState("");
  const fileInputRef = useRef(null);

  const [updateProfile, { isLoading: isSaving }] = useUpdateMyProfileMutation();
  const [updateAvatar, { isLoading: isUploading }] = useUpdateMyAvatarMutation();

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setUsername(user.username || "");
      setBio(user.bio || "");
      setAvatarPreview("");
    }
  }, [user]);

  const hasChanges = useMemo(() => {
    return (
      name !== (user?.name || "") ||
      username !== (user?.username || "") ||
      bio !== (user?.bio || "")
    );
  }, [name, username, bio, user]);

  const onPickAvatar = () => fileInputRef.current?.click();

  const onAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAvatarPreview(url);

    const form = new FormData();
    form.append("avatar", file);
    const res = await updateAvatar(form);
    if (res?.data?.user) dispatch(userExists(res.data.user));
  };

  const onSave = async () => {
    const res = await updateProfile({ name, username, bio });
    if (res?.data?.user) dispatch(userExists(res.data.user));
  };

  const onCancel = () => {
    setName(user?.name || "");
    setUsername(user?.username || "");
    setBio(user?.bio || "");
  };

  const handleBack = () => {
    navigate(-1); // Go back to previous page
  };

  const logoutHandler = async () => {
    try {
      const { data } = await axios.get(`${server}/api/v1/user/logout`, {
        withCredentials: true,
      });
      dispatch(userNotExists());
      toast.success(data.message);
      navigate("/login");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <Box height={"100%"} display={"flex"} flexDirection={"column"} padding={"2rem"}>
      {/* Top Section - Back Button and Logout */}
      <Box display={"flex"} alignItems={"center"} justifyContent={"space-between"} marginBottom={"1rem"}>
        {/* Left side - Back Button */}
        <Box display={"flex"} alignItems={"center"}>
          <IconButton 
            onClick={handleBack}
            sx={{ 
              color: "primary.main",
              "&:hover": {
                backgroundColor: "primary.light",
                color: "white"
              }
            }}
          >
            <ArrowBack />
          </IconButton>
          <Typography variant="h6" sx={{ marginLeft: "8px", fontWeight: "bold" }}>
            Back
          </Typography>
        </Box>

        {/* Right side - Logout Button */}
        <Button
          variant="outlined"
          color="error"
          startIcon={<Logout />}
          onClick={logoutHandler}
          sx={{
            borderColor: "error.main",
            color: "error.main",
            "&:hover": {
              backgroundColor: "error.main",
              color: "white",
              borderColor: "error.main"
            }
          }}
        >
          Logout
        </Button>
      </Box>

      {/* Profile Card */}
      <Box display={"flex"} alignItems={"flex-start"} justifyContent={"center"} flex={1}>
        <Card sx={{ width: "100%", maxWidth: 600 }}>
          <CardHeader title="Your Profile" subheader="Update your personal information" />
          <Divider />
          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} display={"flex"} justifyContent={"center"}>
                <Stack alignItems={"center"} spacing={1}>
                  <Avatar
                    src={avatarPreview || transformImage(user?.avatar?.url)}
                    sx={{ width: 120, height: 120, border: "3px solid rgba(0,0,0,0.1)" }}
                  />
                  <Button variant="outlined" size="small" onClick={onPickAvatar} disabled={isUploading}>
                    {isUploading ? "Uploading..." : "Change Avatar"}
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={onAvatarChange}
                  />
                </Stack>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Name"
                  fullWidth
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Username"
                  fullWidth
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Bio"
                  fullWidth
                  multiline
                  minRows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </Grid>
            </Grid>
          </CardContent>
          <CardActions sx={{ justifyContent: "flex-end", padding: "1rem" }}>
            <Button onClick={onCancel} disabled={!hasChanges || isSaving} sx={{ marginRight: 1 }}>
              Cancel
            </Button>
            <Button variant="contained" onClick={onSave} disabled={!hasChanges || isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </CardActions>
        </Card>
      </Box>
    </Box>
  );
};

export default AppLayout()(ProfilePage); 