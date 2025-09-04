import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Typography,
  Avatar,
  Stack,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Button,
  DialogActions,
} from "@mui/material";
import { Close as CloseIcon, Visibility as VisibilityIcon, Schedule as ScheduleIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { useGetStorySeenInfoQuery, useDeleteStoryMutation } from "../../redux/api/api";
import { transformImage } from "../../lib/features";
import { useSelector } from "react-redux";

const StoryInsights = ({ story, open, onClose }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteStory] = useDeleteStoryMutation();
  const { user } = useSelector((state) => state.auth);
  const { data: seenInfo } = useGetStorySeenInfoQuery(story?._id, {
    skip: !story?._id || !open,
  });

  if (!story) return null;

  // Only show insights for story owner
  if (story.owner?._id !== user?._id) {
    return null;
  }

  const handleDelete = async () => {
    try {
      await deleteStory(story._id);
      setShowDeleteConfirm(false);
      onClose();
    } catch (error) {
      console.error("Error deleting story:", error);
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h6">Story Insights</Typography>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          {/* Story Info */}
          <Box>
            <Typography variant="subtitle1" sx={{ mb: 1 }}>
              Your Story
            </Typography>
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar
                src={transformImage(story.owner?.avatar?.url)}
                sx={{ width: 48, height: 48 }}
              />
              <Box>
                <Typography variant="body1">{story.owner?.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {story.media.length} {story.media.length === 1 ? "item" : "items"}
                </Typography>
              </Box>
            </Stack>
          </Box>

          <Divider />

          {/* Seen Stats */}
          <Box>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <VisibilityIcon color="primary" />
              <Typography variant="h6">
                {seenInfo?.seenCount || 0} views
              </Typography>
            </Stack>

            {seenInfo?.story?.seenBy && seenInfo.story.seenBy.length > 0 ? (
              <List sx={{ p: 0 }}>
                {seenInfo.story.seenBy.map((user, index) => (
                  <ListItem key={user._id} sx={{ px: 0 }}>
                    <ListItemAvatar>
                      <Avatar src={transformImage(user.avatar?.url)} />
                    </ListItemAvatar>
                    <ListItemText
                      primary={user.name}
                      secondary={
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <ScheduleIcon sx={{ fontSize: 14 }} />
                          <Typography variant="caption">
                            {formatTime(story.createdAt)}
                          </Typography>
                        </Stack>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Box sx={{ textAlign: "center", py: 3 }}>
                <VisibilityIcon sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  No views yet
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  When friends view your story, they'll appear here
                </Typography>
              </Box>
            )}
          </Box>

          {/* Story Expiry */}
          <Box sx={{ mt: 2, p: 2, backgroundColor: "grey.50", borderRadius: 1 }}>
            <Typography variant="caption" color="text.secondary">
              This story will expire in {formatTime(story.expiresAt)}
            </Typography>
          </Box>
        </Stack>
      </DialogContent>
      
      <DialogActions sx={{ p: 2, pt: 0 }}>
        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => setShowDeleteConfirm(true)}
          sx={{ mr: 1 }}
        >
          Delete Story
        </Button>
      </DialogActions>
    </Dialog>

    {/* Delete Confirmation Dialog */}
    <Dialog open={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} maxWidth="xs" fullWidth>
      <DialogTitle>Delete Story</DialogTitle>
      <DialogContent>
        <Typography>
          Are you sure you want to delete this story? This action cannot be undone.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
        <Button onClick={handleDelete} color="error" variant="contained">
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  </>
  );
};

export default StoryInsights; 