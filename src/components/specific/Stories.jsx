import React, { useRef, useState } from "react";
import { Avatar, Box, IconButton, Stack, Tooltip, Typography, Badge } from "@mui/material";
import { Add as AddIcon, Visibility as VisibilityIcon, Analytics as AnalyticsIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { useGetStoryFeedQuery, useCreateStoryMutation, useGetMyStoriesQuery, useDeleteStoryMutation } from "../../redux/api/api";
import { transformImage } from "../../lib/features";
import StoryViewer from "./StoryViewer";
import StoryInsights from "./StoryInsights";
import useStoryRealtime from "../../hooks/useStoryRealtime";
import { getSocket } from "../../socket";
import { useSelector } from "react-redux";

const Stories = () => {
  const { data } = useGetStoryFeedQuery("");
  const { data: myStories } = useGetMyStoriesQuery("");
  const [createStory] = useCreateStoryMutation();
  const fileRef = useRef(null);
  const [selectedStory, setSelectedStory] = useState(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [insightsStory, setInsightsStory] = useState(null);
  const [insightsOpen, setInsightsOpen] = useState(false);
  const [deleteStory] = useDeleteStoryMutation();
  const { user } = useSelector((state) => state.auth);

  // Initialize real-time story updates
  useStoryRealtime();

  const openPicker = () => fileRef.current?.click();

  const onFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const form = new FormData();
    files.slice(0, 5).forEach((f) => form.append("files", f));
    const result = await createStory(form);
    
    // Emit socket event for real-time updates
    const socket = getSocket();
    if (socket && result.data) {
      socket.emit("story:create", result.data.story);
    }
  };

  const handleStoryClick = (story) => {
    setSelectedStory(story);
    setViewerOpen(true);
  };

  const handleCloseViewer = () => {
    setViewerOpen(false);
    setSelectedStory(null);
  };

  const handleInsightsClick = (story) => {
    setInsightsStory(story);
    setInsightsOpen(true);
  };

  const handleCloseInsights = () => {
    setInsightsOpen(false);
    setInsightsStory(null);
  };

  const handleDeleteStory = async (storyId, e) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this story? This action cannot be undone.")) {
      try {
        await deleteStory(storyId);
        
        // Emit socket event for real-time updates
        const socket = getSocket();
        if (socket) {
          socket.emit("story:delete", storyId);
        }
      } catch (error) {
        console.error("Error deleting story:", error);
      }
    }
  };

  return (
    <>
      <Stack direction={"row"} alignItems={"center"} spacing={2} sx={{ px: 2, py: 1, overflowX: "auto" }}>
        <Tooltip title="Add Story">
          <Box>
            <IconButton onClick={openPicker} sx={{ border: "2px dashed #ccc", width: 56, height: 56 }}>
              <AddIcon />
            </IconButton>
            <input type="file" accept="image/*,video/*" multiple style={{ display: "none" }} ref={fileRef} onChange={onFiles} />
          </Box>
        </Tooltip>

        {(data?.stories || []).map((s) => {
          const isMyStory = s.owner?._id === user?._id;
          
          return (
            <Tooltip 
              key={s._id} 
              title={
                <Box>
                  <Typography variant="body2">{s.owner?.name || "Story"}</Typography>
                  {isMyStory && s.seenBy && s.seenBy.length > 0 && (
                    <Typography variant="caption" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <VisibilityIcon sx={{ fontSize: 12 }} />
                      {s.seenBy.length} seen
                    </Typography>
                  )}
                  {isMyStory && (
                    <>
                      <Typography variant="caption" sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
                        <AnalyticsIcon sx={{ fontSize: 12 }} />
                        Click for insights
                      </Typography>
                      <Typography variant="caption" sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
                        <DeleteIcon sx={{ fontSize: 12 }} />
                        Click to delete
                      </Typography>
                    </>
                  )}
                </Box>
              }
            >
              <Box sx={{ cursor: "pointer", position: "relative" }} onClick={() => handleStoryClick(s)}>
                <Badge
                  badgeContent={isMyStory ? (s.seenBy?.length || 0) : undefined}
                  color="primary"
                  max={99}
                  sx={{
                    "& .MuiBadge-badge": {
                      fontSize: "0.6rem",
                      height: "16px",
                      minWidth: "16px",
                    },
                  }}
                >
                  <Avatar 
                    src={transformImage(s.owner?.avatar?.url)} 
                    sx={{ 
                      width: 56, 
                      height: 56, 
                      border: "2px solid #1976d2",
                      opacity: isMyStory && s.seenBy?.length > 0 ? 0.7 : 1,
                    }} 
                  />
                </Badge>
                {isMyStory && (
                  <>
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleInsightsClick(s);
                      }}
                      sx={{
                        position: "absolute",
                        top: -5,
                        right: -5,
                        backgroundColor: "primary.main",
                        color: "white",
                        width: 20,
                        height: 20,
                        "&:hover": {
                          backgroundColor: "primary.dark",
                        },
                      }}
                    >
                      <AnalyticsIcon sx={{ fontSize: 12 }} />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={(e) => handleDeleteStory(s._id, e)}
                      sx={{
                        position: "absolute",
                        top: -5,
                        left: -5,
                        backgroundColor: "error.main",
                        color: "white",
                        width: 20,
                        height: 20,
                        "&:hover": {
                          backgroundColor: "error.dark",
                        },
                      }}
                    >
                      <DeleteIcon sx={{ fontSize: 12 }} />
                    </IconButton>
                  </>
                )}
              </Box>
            </Tooltip>
          );
        })}
      </Stack>

      <StoryViewer 
        story={selectedStory} 
        open={viewerOpen} 
        onClose={handleCloseViewer} 
      />

      <StoryInsights
        story={insightsStory}
        open={insightsOpen}
        onClose={handleCloseInsights}
      />
    </>
  );
};

export default Stories; 