import React, { useEffect, useMemo, useRef, useState } from "react";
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
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import {
  useUpdateMyAvatarMutation,
  useUpdateMyProfileMutation,
} from "../redux/api/api";
import { userExists } from "../redux/reducers/auth";
import { transformImage } from "../lib/features";

const ProfilePage = () => {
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

  return (
    <Box height={"100%"} display={"flex"} alignItems={"flex-start"} justifyContent={"center"} padding={"2rem"}>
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
          <Button onClick={onCancel} disabled={!hasChanges || isSaving}>
            Cancel
          </Button>
          <Button variant="contained" onClick={onSave} disabled={!hasChanges || isSaving}>
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </CardActions>
      </Card>
    </Box>
  );
};

export default AppLayout()(ProfilePage); 