import React, { useState } from "react";
import {
  Box,
  IconButton,
  TextField,
  Stack,
  Typography,
  Avatar,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import {
  Favorite,
  ThumbUp,
  EmojiEmotions,
  Send,
  Comment,
} from "@mui/icons-material";
import { useAddStoryReactionMutation, useAddStoryCommentMutation, useGetStoryReactionsQuery } from "../../redux/api/api";
import { transformImage } from "../../lib/features";
import { useSelector } from "react-redux";

const StoryReactions = ({ story, onClose }) => {
  const [showCommentDialog, setShowCommentDialog] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [addReaction] = useAddStoryReactionMutation();
  const [addComment] = useAddStoryCommentMutation();
  const { user } = useSelector((state) => state.auth);
  
  const { data: reactionsData } = useGetStoryReactionsQuery(story?._id, {
    skip: !story?._id,
  });

  const reactions = reactionsData?.reactions || [];
  const comments = reactionsData?.comments || [];

  const handleReaction = async (emoji) => {
    try {
      await addReaction({ storyId: story._id, emoji });
    } catch (error) {
      console.error("Error adding reaction:", error);
    }
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    
    try {
      await addComment({ storyId: story._id, text: commentText });
      setCommentText("");
      setShowCommentDialog(false);
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  const getReactionCount = (emoji) => {
    return reactions.filter(reaction => reaction.emoji === emoji).length;
  };

  const hasUserReacted = (emoji) => {
    return reactions.some(
      reaction => reaction.user._id === user?._id && reaction.emoji === emoji
    );
  };

  return (
    <>
      <Box sx={{ p: 2, backgroundColor: "rgba(0,0,0,0.8)" }}>
        {/* Reaction Buttons */}
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          <IconButton
            onClick={() => handleReaction("❤️")}
            sx={{
              color: hasUserReacted("❤️") ? "#ff4444" : "white",
              backgroundColor: hasUserReacted("❤️") ? "rgba(255,68,68,0.2)" : "rgba(255,255,255,0.1)",
              "&:hover": {
                backgroundColor: hasUserReacted("❤️") ? "rgba(255,68,68,0.3)" : "rgba(255,255,255,0.2)",
              },
            }}
          >
            <Favorite />
          </IconButton>
          
          <IconButton
            onClick={() => handleReaction("👍")}
            sx={{
              color: hasUserReacted("👍") ? "#4CAF50" : "white",
              backgroundColor: hasUserReacted("👍") ? "rgba(76,175,80,0.2)" : "rgba(255,255,255,0.1)",
              "&:hover": {
                backgroundColor: hasUserReacted("👍") ? "rgba(76,175,80,0.3)" : "rgba(255,255,255,0.2)",
              },
            }}
          >
            <ThumbUp />
          </IconButton>
          
          <IconButton
            onClick={() => handleReaction("😊")}
            sx={{
              color: hasUserReacted("😊") ? "#FF9800" : "white",
              backgroundColor: hasUserReacted("😊") ? "rgba(255,152,0,0.2)" : "rgba(255,255,255,0.1)",
              "&:hover": {
                backgroundColor: hasUserReacted("😊") ? "rgba(255,152,0,0.3)" : "rgba(255,255,255,0.2)",
              },
            }}
          >
            <EmojiEmotions />
          </IconButton>
          
          <IconButton
            onClick={() => setShowCommentDialog(true)}
            sx={{
              color: "white",
              backgroundColor: "rgba(255,255,255,0.1)",
              "&:hover": {
                backgroundColor: "rgba(255,255,255,0.2)",
              },
            }}
          >
            <Comment />
          </IconButton>
        </Stack>

        {/* Reaction Counts */}
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          {getReactionCount("❤️") > 0 && (
            <Chip
              label={`❤️ ${getReactionCount("❤️")}`}
              size="small"
              sx={{ backgroundColor: "rgba(255,68,68,0.2)", color: "white" }}
            />
          )}
          {getReactionCount("👍") > 0 && (
            <Chip
              label={`👍 ${getReactionCount("👍")}`}
              size="small"
              sx={{ backgroundColor: "rgba(76,175,80,0.2)", color: "white" }}
            />
          )}
          {getReactionCount("😊") > 0 && (
            <Chip
              label={`😊 ${getReactionCount("😊")}`}
              size="small"
              sx={{ backgroundColor: "rgba(255,152,0,0.2)", color: "white" }}
            />
          )}
        </Stack>

        {/* Comments - Only show to story owner */}
        {story.owner?._id === user?._id && comments.length > 0 && (
          <Box>
            <Typography variant="caption" sx={{ mb: 1, display: "block", color: "white" }}>
              Comments ({comments.length}):
            </Typography>
            <Stack spacing={1}>
              {comments.slice(-3).map((comment, index) => (
                <Box key={index} sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                  <Avatar
                    src={transformImage(comment.user?.avatar?.url)}
                    sx={{ width: 24, height: 24 }}
                  />
                  <Box>
                    <Typography variant="caption" sx={{ color: "white", fontWeight: "bold" }}>
                      {comment.user?.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "white", display: "block" }}>
                      {comment.text}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Stack>
          </Box>
        )}
      </Box>

      {/* Comment Dialog */}
      <Dialog open={showCommentDialog} onClose={() => setShowCommentDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Comment</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Your comment"
            fullWidth
            multiline
            rows={3}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleComment();
              }
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCommentDialog(false)}>Cancel</Button>
          <Button onClick={handleComment} variant="contained" disabled={!commentText.trim()}>
            <Send sx={{ mr: 1 }} />
            Send
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default StoryReactions; 