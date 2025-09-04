import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Done as DoneIcon,
  Edit as EditIcon,
  KeyboardBackspace as KeyboardBackspaceIcon,
  Menu as MenuIcon,
} from "@mui/icons-material";
import {
  Backdrop,
  Box,
  Button,
  CircularProgress,
  Drawer,
  Grid,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
  Card,
  CardHeader,
  CardContent,
  Divider,
  Chip,
} from "@mui/material";
import React, { Suspense, lazy, memo, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { LayoutLoader } from "../components/layout/Loaders";
import AvatarCard from "../components/shared/AvatarCard";
import { Link } from "../components/styles/StyledComponents";
import { bgGradient, matBlack } from "../constants/color";
import { useDispatch, useSelector } from "react-redux";
import UserItem from "../components/shared/UserItem";
import { useAsyncMutation, useErrors } from "../hooks/hook";
import {
  useChatDetailsQuery,
  useDeleteChatMutation,
  useMyGroupsQuery,
  useRemoveGroupMemberMutation,
  useRenameGroupMutation,
} from "../redux/api/api";
import { setIsAddMember, setIsNewGroup } from "../redux/reducers/misc";

const ConfirmDeleteDialog = lazy(() =>
  import("../components/dialogs/ConfirmDeleteDialog")
);
const AddMemberDialog = lazy(() =>
  import("../components/dialogs/AddMemberDialog")
);

const Groups = () => {
  const chatId = useSearchParams()[0].get("group");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isAddMember } = useSelector((state) => state.misc);

  const myGroups = useMyGroupsQuery("");

  const groupDetails = useChatDetailsQuery(
    { chatId, populate: true },
    { skip: !chatId }
  );

  const [updateGroup, isLoadingGroupName] = useAsyncMutation(
    useRenameGroupMutation
  );

  const [removeMember, isLoadingRemoveMember] = useAsyncMutation(
    useRemoveGroupMemberMutation
  );

  const [deleteGroup, isLoadingDeleteGroup] = useAsyncMutation(
    useDeleteChatMutation
  );

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [confirmDeleteDialog, setConfirmDeleteDialog] = useState(false);

  const [groupName, setGroupName] = useState("");
  const [groupNameUpdatedValue, setGroupNameUpdatedValue] = useState("");

  const [members, setMembers] = useState([]);

  const errors = [
    {
      isError: myGroups.isError,
      error: myGroups.error,
    },
    {
      isError: groupDetails.isError,
      error: groupDetails.error,
    },
  ];

  useErrors(errors);

  useEffect(() => {
    const groupData = groupDetails.data;
    if (groupData) {
      setGroupName(groupData.chat.name);
      setGroupNameUpdatedValue(groupData.chat.name);
      setMembers(groupData.chat.members);
    }

    return () => {
      setGroupName("");
      setGroupNameUpdatedValue("");
      setMembers([]);
      setIsEdit(false);
    };
  }, [groupDetails.data]);

  const navigateBack = () => {
    navigate("/");
  };

  const handleMobile = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const handleMobileClose = () => setIsMobileMenuOpen(false);

  const updateGroupName = () => {
    setIsEdit(false);
    updateGroup("Updating Group Name...", {
      chatId,
      name: groupNameUpdatedValue,
    });
  };

  const openConfirmDeleteHandler = () => {
    setConfirmDeleteDialog(true);
  };

  const closeConfirmDeleteHandler = () => {
    setConfirmDeleteDialog(false);
  };

  const openAddMemberHandler = () => {
    dispatch(setIsAddMember(true));
  };

  const openCreateGroupHandler = () => {
    dispatch(setIsNewGroup(true));
  };

  const deleteHandler = () => {
    deleteGroup("Deleting Group...", chatId);
    closeConfirmDeleteHandler();
    navigate("/groups");
  };

  const removeMemberHandler = (userId) => {
    removeMember("Removing Member...", { chatId, userId });
  };

  useEffect(() => {
    if (chatId) {
      setGroupName(`Group Name ${chatId}`);
      setGroupNameUpdatedValue(`Group Name ${chatId}`);
    }

    return () => {
      setGroupName("");
      setGroupNameUpdatedValue("");
      setIsEdit(false);
    };
  }, [chatId]);

  const IconBtns = (
    <>
      <Box
        sx={{
          display: {
            xs: "block",
            sm: "none",
            position: "fixed",
            right: "1rem",
            top: "1rem",
          },
        }}
      >
        <IconButton onClick={handleMobile}>
          <MenuIcon />
        </IconButton>
      </Box>

      <Tooltip title="back">
        <IconButton
          sx={{
            position: "absolute",
            top: "2rem",
            left: "2rem",
            bgcolor: matBlack,
            color: "white",
            ":hover": {
              bgcolor: "rgba(0,0,0,0.7)",
            },
          }}
          onClick={navigateBack}
        >
          <KeyboardBackspaceIcon />
        </IconButton>
      </Tooltip>
    </>
  );

  const GroupName = (
    <Stack direction={"row"} alignItems={"center"} spacing={"0.75rem"}>
      {isEdit ? (
        <>
          <TextField
            value={groupNameUpdatedValue}
            onChange={(e) => setGroupNameUpdatedValue(e.target.value)}
            size="small"
          />
          <IconButton onClick={updateGroupName} disabled={isLoadingGroupName}>
            <DoneIcon />
          </IconButton>
        </>
      ) : (
        <>
          <Typography variant="h5" fontWeight={600}>{groupName}</Typography>
          <IconButton disabled={isLoadingGroupName} onClick={() => setIsEdit(true)}>
            <EditIcon />
          </IconButton>
        </>
      )}
      <Chip label={`${members.length} members`} size="small" />
    </Stack>
  );

  const ButtonGroup = (
    <Stack direction={{ xs: "column-reverse", sm: "row" }} spacing={"1rem"}>
      <Button size="large" color="error" startIcon={<DeleteIcon />} onClick={openConfirmDeleteHandler}>
        Delete Group
      </Button>
      <Button size="large" variant="contained" startIcon={<AddIcon />} onClick={openAddMemberHandler}>
        Add Member
      </Button>
    </Stack>
  );

  return myGroups.isLoading ? (
    <LayoutLoader />
  ) : (
    <Grid container height={"100vh"}>
      <Grid
        item
        sx={{
          display: {
            xs: "none",
            sm: "block",
          },
        }}
        sm={4}
      >
        <GroupsList myGroups={myGroups?.data?.groups} chatId={chatId} />
      </Grid>

      <Grid
        item
        xs={12}
        sm={8}
        sx={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", padding: "1rem", gap: "1rem" }}
      >
        {IconBtns}

        {groupName ? (
          <Card sx={{ width: "100%", maxWidth: 900 }}>
            <CardHeader title={GroupName} sx={{ px: { xs: 2, md: 4 }, py: 2 }} />
            <CardContent sx={{ px: { xs: 2, md: 4 }, pt: 0 }}>
              <Typography variant="subtitle1" sx={{ mt: 1, mb: 2 }}>
                Members
              </Typography>
              <Stack spacing={"1rem"} height={"50vh"} overflow={"auto"}>
                {isLoadingRemoveMember ? (
                  <CircularProgress />
                ) : (
                  members.map((i, idx) => (
                    <>
                      <UserItem
                        user={i}
                        key={i._id}
                        isAdded
                        styling={{
                          boxShadow: "0 0 0.5rem  rgba(0,0,0,0.1)",
                          padding: "0.75rem 1rem",
                          borderRadius: "0.75rem",
                          background: "#fff",
                        }}
                        handler={removeMemberHandler}
                      />
                      {idx !== members.length - 1 && <Divider />}
                    </>
                  ))
                )}
              </Stack>

              <Box mt={3} display={"flex"} justifyContent={{ xs: "stretch", sm: "flex-end" }}>
                {ButtonGroup}
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Card sx={{ width: "100%", maxWidth: 900 }}>
            <CardHeader title="Groups" subheader="Select a group to see details" />
            <CardContent>
              <Stack alignItems={"center"} spacing={2}>
                <Typography variant="body1">No group selected</Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateGroupHandler}>
                  Create New Group
                </Button>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Grid>

      {isAddMember && (
        <Suspense fallback={<Backdrop open />}>
          <AddMemberDialog chatId={chatId} />
        </Suspense>
      )}

      {confirmDeleteDialog && (
        <Suspense fallback={<Backdrop open />}>
          <ConfirmDeleteDialog
            open={confirmDeleteDialog}
            handleClose={closeConfirmDeleteHandler}
            deleteHandler={deleteHandler}
          />
        </Suspense>
      )}

      <Drawer
        sx={{
          display: {
            xs: "block",
            sm: "none",
          },
        }}
        open={isMobileMenuOpen}
        onClose={handleMobileClose}
      >
        <GroupsList
          w={"50vw"}
          myGroups={myGroups?.data?.groups}
          chatId={chatId}
        />
      </Drawer>
    </Grid>
  );
};

const GroupsList = ({ w = "100%", myGroups = [], chatId }) => {
  const [query, setQuery] = useState("");
  const filtered = useMemo(
    () => myGroups.filter((g) => g?.name?.toLowerCase?.().includes(query.toLowerCase())),
    [myGroups, query]
  );

  return (
    <Stack
      width={w}
      sx={{
        backgroundImage: bgGradient,
        height: "100vh",
        overflow: "auto",
        bgcolor: "#fafafa",
      }}
      spacing={0}
    >
      <Stack sx={{ px: 2, py: 1 }} spacing={1}>
        <Typography variant="subtitle2" color="text.secondary">
          Groups ({filtered.length})
        </Typography>
        <TextField
          size="small"
          placeholder="Search groups..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </Stack>
      <Divider />

      {filtered.length > 0 ? (
        filtered.map((group) => (
          <GroupListItem group={group} chatId={chatId} key={group._id} />
        ))
      ) : (
        <Typography textAlign={"center"} padding="1rem">
          No groups
        </Typography>
      )}
    </Stack>
  );
};

const GroupListItem = memo(({ group, chatId }) => {
  const { name, avatar, _id } = group;
  const isSelected = chatId === _id;

  return (
    <Link
      to={`?group=${_id}`}
      onClick={(e) => {
        if (chatId === _id) e.preventDefault();
      }}
      sx={{ textDecoration: "none" }}
    >
      <Stack
        direction={"row"}
        spacing={"1rem"}
        alignItems={"center"}
        sx={{
          px: 2,
          py: 1,
          bgcolor: isSelected ? "#1f1f1f" : "transparent",
          color: isSelected ? "#fff" : "inherit",
          borderRadius: "0.5rem",
          mx: 1,
          my: 0.5,
        }}
      >
        <AvatarCard avatar={avatar} />
        <Typography noWrap title={name}>{name}</Typography>
      </Stack>
    </Link>
  );
});

export default Groups;
