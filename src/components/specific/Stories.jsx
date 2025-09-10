import React, { useRef, useState } from "react";
import { Avatar, Box, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import { Add as AddIcon, Analytics as AnalyticsIcon } from "@mui/icons-material";
import { useGetStoryFeedQuery, useCreateStoryMutation, useGetMyStoriesQuery } from "../../redux/api/api";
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
            <Box key={s._id} sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5 }}>
              <Tooltip 
                title={
                  <Box>
                    <Typography variant="body2">{s.owner?.name || "Story"}</Typography>
                    {isMyStory && (
                      <Typography variant="caption" sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.5 }}>
                        <AnalyticsIcon sx={{ fontSize: 12 }} />
                        Click for insights
                      </Typography>
                    )}
                  </Box>
                }
              >
                <Box sx={{ cursor: "pointer", position: "relative" }} onClick={() => handleStoryClick(s)}>
                  <Avatar 
                    src={transformImage(s.owner?.avatar?.url)} 
                    sx={{ 
                      width: 56, 
                      height: 56, 
                      border: "2px solid #1976d2",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        opacity: 0.8,
                      }
                    }} 
                  />
                  
                  {/* Only show insights button for own stories */}
                  {isMyStory && (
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
                  )}
                </Box>
              </Tooltip>
              
              {/* User name display below avatar */}
              <Typography 
                variant="caption" 
                sx={{ 
                  fontSize: "0.7rem",
                  fontWeight: 500,
                  color: "#333",
                  textAlign: "center",
                  maxWidth: 60,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  lineHeight: 1.2,
                  position: "relative",
                }}
              >
                {s.owner?.name || "Unknown"}
                {isMyStory && (
                  <Box
                    component="span"
                    sx={{
                      position: "absolute",
                      top: -2,
                      right: -8,
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      backgroundColor: "#1976d2",
                      border: "1px solid white",
                    }}
                  />
                )}
              </Typography>
            </Box>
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