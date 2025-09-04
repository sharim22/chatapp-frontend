import React, { useEffect, useState } from "react";
import { Snackbar, Alert, Box, Typography, Avatar, Stack } from "@mui/material";
import { getSocket } from "../../socket";
import { NEW_STORY, STORY_VIEWED, STORY_DELETED } from "../../constants/events";
import { transformImage } from "../../lib/features";

const StoryNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const socket = getSocket();

  useEffect(() => {
    if (!socket) return;

    const handleNewStory = (data) => {
      setNotifications(prev => [...prev, {
        id: Date.now(),
        type: "new_story",
        message: `${data.story.owner.name} added a new story`,
        avatar: data.story.owner.avatar,
        duration: 4000,
      }]);
    };

    const handleStoryViewed = (data) => {
      setNotifications(prev => [...prev, {
        id: Date.now(),
        type: "viewed",
        message: `${data.viewedBy.name} viewed your story`,
        avatar: data.viewedBy.avatar,
        duration: 3000,
      }]);
    };

    const handleStoryDeleted = (data) => {
      setNotifications(prev => [...prev, {
        id: Date.now(),
        type: "deleted",
        message: "Story deleted",
        duration: 2000,
      }]);
    };

    socket.on(NEW_STORY, handleNewStory);
    socket.on(STORY_VIEWED, handleStoryViewed);
    socket.on(STORY_DELETED, handleStoryDeleted);

    return () => {
      socket.off(NEW_STORY, handleNewStory);
      socket.off(STORY_VIEWED, handleStoryViewed);
      socket.off(STORY_DELETED, handleStoryDeleted);
    };
  }, [socket]);

  const handleClose = (id) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  return (
    <>
      {notifications.map((notification) => (
        <Snackbar
          key={notification.id}
          open={true}
          autoHideDuration={notification.duration}
          onClose={() => handleClose(notification.id)}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert
            onClose={() => handleClose(notification.id)}
            severity={notification.type === "deleted" ? "info" : "success"}
            sx={{ width: "100%" }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              {notification.avatar && (
                <Avatar
                  src={transformImage(notification.avatar?.url)}
                  sx={{ width: 24, height: 24 }}
                />
              )}
              <Typography variant="body2">
                {notification.message}
              </Typography>
            </Stack>
          </Alert>
        </Snackbar>
      ))}
    </>
  );
};

export default StoryNotifications; 