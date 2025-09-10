import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  IconButton,
  Box,
  Typography,
  Avatar,
  Stack,
  Chip,
  Tooltip,
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import { Close as CloseIcon, Visibility as VisibilityIcon, Send as SendIcon } from "@mui/icons-material";
import { useMarkStoryAsSeenMutation, useGetStorySeenInfoQuery, useMyChatsQuery } from "../../redux/api/api";
import { transformImage } from "../../lib/features";
import { useSelector } from "react-redux";
import { getSocket } from "../../socket";
import StoryReactions from "./StoryReactions";

const StoryViewer = ({ story, open, onClose }) => {
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [sendMenuAnchor, setSendMenuAnchor] = useState(null);
  const [markStoryAsSeen] = useMarkStoryAsSeenMutation();
  const { user } = useSelector((state) => state.auth);
  const socket = getSocket();
  const { data: seenInfo } = useGetStorySeenInfoQuery(story?._id, {
    skip: !story?._id || !open,
  });
  const { data: chatsData } = useMyChatsQuery("", {
    skip: !open,
  });

  useEffect(() => {
    if (open && story) {
      // Mark story as seen when opened
      markStoryAsSeen(story._id);
      
      // Emit socket event for real-time updates
      if (socket) {
        socket.emit("story:view", story._id);
      }
      
      setCurrentMediaIndex(0);
    }
  }, [open, story, markStoryAsSeen, socket]);

  if (!story) return null;

  const currentMedia = story.media[currentMediaIndex];

  const handleNext = () => {
    if (currentMediaIndex < story.media.length - 1) {
      setCurrentMediaIndex(currentMediaIndex + 1);
    } else {
      onClose();
    }
  };

  const handlePrevious = () => {
    if (currentMediaIndex > 0) {
      setCurrentMediaIndex(currentMediaIndex - 1);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "ArrowRight") handleNext();
    if (e.key === "ArrowLeft") handlePrevious();
    if (e.key === "Escape") onClose();
  };

  const handleSendToChat = (chatId) => {
    const currentMedia = story.media[currentMediaIndex];
    const storyData = {
      type: currentMedia.type,
      url: currentMedia.url,
      caption: story.caption || "",
      fromStory: true,
      storyId: story._id,
      storyOwner: story.owner?.name
    };
    
    // Emit socket event to send story to chat
    if (socket) {
      socket.emit("message:send", {
        chatId,
        content: `📸 Story from ${story.owner?.name}`,
        attachments: [storyData]
      });
    }
    
    setSendMenuAnchor(null);
  };

  const handleSendMenuOpen = (event) => {
    setSendMenuAnchor(event.currentTarget);
  };

  const handleSendMenuClose = () => {
    setSendMenuAnchor(null);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          backgroundColor: "black",
          color: "white",
          borderRadius: 2,
        },
      }}
      onKeyDown={handleKeyPress}
    >
      <DialogContent sx={{ p: 0, position: "relative" }}>
        {/* Header */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 10,
            p: 2,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)",
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Stack direction="row" alignItems="center" spacing={1}>
              <Avatar
                src={transformImage(story.owner?.avatar?.url)}
                sx={{ width: 40, height: 40, border: "2px solid rgba(255,255,255,0.3)" }}
              />
              <Box>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 600, 
                    fontSize: "1rem",
                    textShadow: "0 1px 2px rgba(0,0,0,0.5)"
                  }}
                >
                  {story.owner?.name || "Unknown User"}
                </Typography>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    color: "rgba(255,255,255,0.7)",
                    fontSize: "0.7rem",
                    display: "block"
                  }}
                >
                  {new Date(story.createdAt).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1}>
              {/* Send to Chat Button - Available for everyone */}
              <IconButton 
                onClick={handleSendMenuOpen} 
                sx={{ 
                  color: "white",
                  backgroundColor: "rgba(255,255,255,0.1)",
                  "&:hover": {
                    backgroundColor: "rgba(255,255,255,0.2)",
                  },
                }}
              >
                <SendIcon />
              </IconButton>
              
              <IconButton onClick={onClose} sx={{ color: "white" }}>
                <CloseIcon />
              </IconButton>
            </Stack>
          </Stack>
        </Box>

        {/* Media */}
        <Box sx={{ position: "relative", height: "70vh" }}>
          {/* Progress indicator for multiple media */}
          {story.media.length > 1 && (
            <Box sx={{ position: "absolute", top: 10, left: 10, right: 10, zIndex: 5 }}>
              <Stack direction="row" spacing={0.5}>
                {story.media.map((_, index) => (
                  <Box
                    key={index}
                    sx={{
                      flex: 1,
                      height: 2,
                      backgroundColor: "rgba(255,255,255,0.3)",
                      borderRadius: 1,
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        width: index <= currentMediaIndex ? "100%" : "0%",
                        height: "100%",
                        backgroundColor: "white",
                        transition: "width 0.3s ease",
                      }}
                    />
                  </Box>
                ))}
              </Stack>
            </Box>
          )}

          {currentMedia?.type === "video" ? (
            <video
              src={currentMedia.url}
              controls
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          ) : (
            <img
              src={currentMedia?.url}
              alt="Story"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          )}

          {/* Navigation arrows */}
          {story.media.length > 1 && (
            <>
              {currentMediaIndex > 0 && (
                <IconButton
                  onClick={handlePrevious}
                  sx={{
                    position: "absolute",
                    left: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "white",
                    backgroundColor: "rgba(0,0,0,0.5)",
                  }}
                >
                  ←
                </IconButton>
              )}
              {currentMediaIndex < story.media.length - 1 && (
                <IconButton
                  onClick={handleNext}
                  sx={{
                    position: "absolute",
                    right: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "white",
                    backgroundColor: "rgba(0,0,0,0.5)",
                  }}
                >
                  →
                </IconButton>
              )}
            </>
          )}
        </Box>

        {/* Seen information - Only show to story owner */}
        {story.owner?._id === user?._id && (
          <Box sx={{ p: 2, backgroundColor: "rgba(0,0,0,0.8)" }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
              <VisibilityIcon sx={{ fontSize: 16 }} />
              <Typography variant="caption">
                {seenInfo?.seenCount || 0} seen
              </Typography>
            </Stack>

            {seenInfo?.story?.seenBy && seenInfo.story.seenBy.length > 0 && (
              <Box>
                <Typography variant="caption" sx={{ mb: 1, display: "block" }}>
                  Seen by:
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                  {seenInfo.story.seenBy.map((user) => (
                    <Tooltip key={user._id} title={user.name}>
                      <Chip
                        avatar={
                          <Avatar
                            src={transformImage(user.avatar?.url)}
                            sx={{ width: 20, height: 20 }}
                          />
                        }
                        label={user.name}
                        size="small"
                        sx={{
                          backgroundColor: "rgba(255,255,255,0.1)",
                          color: "white",
                          "& .MuiChip-avatar": {
                            width: 20,
                            height: 20,
                          },
                        }}
                      />
                    </Tooltip>
                  ))}
                </Stack>
              </Box>
            )}
          </Box>
        )}

        {/* Story Reactions - Show to everyone */}
        <StoryReactions story={story} onClose={onClose} />
      </DialogContent>

      {/* Send to Chat Menu */}
      <Menu
        anchorEl={sendMenuAnchor}
        open={Boolean(sendMenuAnchor)}
        onClose={handleSendMenuClose}
        PaperProps={{
          sx: {
            maxHeight: 300,
            width: 250,
          },
        }}
      >
        <MenuItem disabled>
          <Typography variant="subtitle2" sx={{ fontWeight: "bold" }}>
            Send to Chat
          </Typography>
        </MenuItem>
        {chatsData?.chats?.map((chat) => (
          <MenuItem 
            key={chat._id} 
            onClick={() => handleSendToChat(chat._id)}
            sx={{ py: 1 }}
          >
            <ListItemIcon>
              <Avatar
                src={transformImage(chat.avatar?.url)}
                sx={{ width: 32, height: 32 }}
              />
            </ListItemIcon>
            <ListItemText
              primary={chat.name}
              secondary={chat.groupChat ? `${chat.members?.length || 0} members` : "Direct chat"}
            />
          </MenuItem>
        ))}
        {(!chatsData?.chats || chatsData.chats.length === 0) && (
          <MenuItem disabled>
            <Typography variant="body2" color="text.secondary">
              No chats available
            </Typography>
          </MenuItem>
        )}
      </Menu>
    </Dialog>
  );
};

export default StoryViewer; 