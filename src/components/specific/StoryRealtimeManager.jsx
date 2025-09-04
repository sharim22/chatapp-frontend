import React, { useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getSocket } from "../../socket";
import { NEW_STORY, STORY_VIEWED, STORY_DELETED, REFETCH_STORIES, STORY_REACTION, STORY_COMMENT } from "../../constants/events";
import api from "../../redux/api/api";
import toast from "react-hot-toast";

const StoryRealtimeManager = () => {
  const dispatch = useDispatch();
  const socket = getSocket();
  const { user } = useSelector((state) => state.auth);

  const handleNewStory = useCallback((data) => {
    console.log("🆕 New story received:", data);
    
    // Show notification for new stories from friends
    if (data.story?.owner?.name && data.story?.owner?._id !== user?._id) {
      toast.success(`${data.story.owner.name} added a new story!`, {
        icon: "📸",
        duration: 4000,
      });
    }
    
    // Invalidate story queries to refetch data
    dispatch(api.util.invalidateTags(["Story"]));
  }, [dispatch, user]);

  const handleStoryViewed = useCallback((data) => {
    console.log("👁️ Story viewed:", data);
    
    // Only show notification to the story owner
    if (data.viewedBy?.name && data.viewedBy?._id !== user?._id) {
      toast.success(`${data.viewedBy.name} viewed your story!`, {
        icon: "👀",
        duration: 3000,
      });
    }
    
    // Update story seen count in real-time
    dispatch(api.util.invalidateTags(["Story"]));
  }, [dispatch, user]);

  const handleStoryDeleted = useCallback((data) => {
    console.log("🗑️ Story deleted:", data);
    
    // Show notification for story deletion
    toast.success("Story deleted successfully!", {
      icon: "✅",
      duration: 2000,
    });
    
    // Remove story from cache and refetch
    dispatch(api.util.invalidateTags(["Story"]));
  }, [dispatch]);

  const handleRefetchStories = useCallback(() => {
    console.log("🔄 Refetching stories...");
    
    // Force refetch all story data
    dispatch(api.util.invalidateTags(["Story"]));
  }, [dispatch]);

  const handleStoryReaction = useCallback((data) => {
    console.log("😊 Story reaction:", data);
    
    // Only show notification to story owner
    if (data.story?.owner?._id === user?._id) {
      toast.success("Someone reacted to your story!", {
        icon: "😊",
        duration: 2000,
      });
    }
    
    // Update story data
    dispatch(api.util.invalidateTags(["Story"]));
  }, [dispatch, user?._id]);

  const handleStoryComment = useCallback((data) => {
    console.log("💬 Story comment:", data);
    
    // Only show notification to story owner
    if (data.story?.owner?._id === user?._id) {
      toast.success("New comment on your story!", {
        icon: "💬",
        duration: 3000,
      });
    }
    
    // Update story data
    dispatch(api.util.invalidateTags(["Story"]));
  }, [dispatch, user?._id]);

  // Handle connection status
  const handleConnect = useCallback(() => {
    console.log("🔌 Socket connected - Story real-time enabled");
    toast.success("Real-time updates connected!", {
      icon: "🔌",
      duration: 2000,
    });
  }, []);

  const handleDisconnect = useCallback(() => {
    console.log("❌ Socket disconnected - Story real-time disabled");
    toast.error("Real-time updates disconnected!", {
      icon: "❌",
      duration: 3000,
    });
  }, []);

  useEffect(() => {
    if (!socket) return;

    // Connection events
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);

    // Story events
    socket.on(NEW_STORY, handleNewStory);
    socket.on(STORY_VIEWED, handleStoryViewed);
    socket.on(STORY_DELETED, handleStoryDeleted);
    socket.on(REFETCH_STORIES, handleRefetchStories);
    socket.on(STORY_REACTION, handleStoryReaction);
    socket.on(STORY_COMMENT, handleStoryComment);

    // Custom story events
    socket.on("story:create", handleNewStory);
    socket.on("story:view", handleStoryViewed);
    socket.on("story:delete", handleStoryDeleted);
    socket.on("story:reaction", handleStoryReaction);
    socket.on("story:comment", handleStoryComment);

    return () => {
      // Cleanup connection events
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);

      // Cleanup story events
      socket.off(NEW_STORY, handleNewStory);
      socket.off(STORY_VIEWED, handleStoryViewed);
      socket.off(STORY_DELETED, handleStoryDeleted);
      socket.off(REFETCH_STORIES, handleRefetchStories);
      socket.off(STORY_REACTION, handleStoryReaction);
      socket.off(STORY_COMMENT, handleStoryComment);

      // Cleanup custom story events
      socket.off("story:create", handleNewStory);
      socket.off("story:view", handleStoryViewed);
      socket.off("story:delete", handleStoryDeleted);
      socket.off("story:reaction", handleStoryReaction);
      socket.off("story:comment", handleStoryComment);
    };
  }, [
    socket,
    handleConnect,
    handleDisconnect,
    handleNewStory,
    handleStoryViewed,
    handleStoryDeleted,
    handleRefetchStories,
    handleStoryReaction,
    handleStoryComment,
  ]);

  // This component doesn't render anything visible
  return null;
};

export default StoryRealtimeManager; 