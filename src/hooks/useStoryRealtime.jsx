import { useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { getSocket } from "../socket";
import { NEW_STORY, STORY_VIEWED, STORY_DELETED, REFETCH_STORIES } from "../constants/events";
import api from "../redux/api/api";

const useStoryRealtime = () => {
  const dispatch = useDispatch();
  const socket = getSocket();

  const handleNewStory = useCallback((data) => {
    console.log("New story received:", data);
    // Invalidate story queries to refetch data
    dispatch(api.util.invalidateTags(["Story"]));
  }, [dispatch]);

  const handleStoryViewed = useCallback((data) => {
    console.log("Story viewed:", data);
    // Update story seen count in real-time
    dispatch(api.util.invalidateTags(["Story"]));
  }, [dispatch]);

  const handleStoryDeleted = useCallback((data) => {
    console.log("Story deleted:", data);
    // Remove story from cache and refetch
    dispatch(api.util.invalidateTags(["Story"]));
  }, [dispatch]);

  const handleRefetchStories = useCallback(() => {
    console.log("Refetching stories...");
    // Force refetch all story data
    dispatch(api.util.invalidateTags(["Story"]));
  }, [dispatch]);

  useEffect(() => {
    if (!socket) return;

    // Listen for story events
    socket.on(NEW_STORY, handleNewStory);
    socket.on(STORY_VIEWED, handleStoryViewed);
    socket.on(STORY_DELETED, handleStoryDeleted);
    socket.on(REFETCH_STORIES, handleRefetchStories);

    // Listen for custom story events
    socket.on("story:create", handleNewStory);
    socket.on("story:view", handleStoryViewed);
    socket.on("story:delete", handleStoryDeleted);

    return () => {
      socket.off(NEW_STORY, handleNewStory);
      socket.off(STORY_VIEWED, handleStoryViewed);
      socket.off(STORY_DELETED, handleStoryDeleted);
      socket.off(REFETCH_STORIES, handleRefetchStories);
      socket.off("story:create", handleNewStory);
      socket.off("story:view", handleStoryViewed);
      socket.off("story:delete", handleStoryDeleted);
    };
  }, [socket, handleNewStory, handleStoryViewed, handleStoryDeleted, handleRefetchStories]);
};

export default useStoryRealtime; 