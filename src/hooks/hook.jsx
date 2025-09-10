import { useEffect, useCallback, useState } from "react";
import { useDispatch } from "react-redux";
import { getSocket } from "../socket";
import { NEW_MESSAGE, NEW_MESSAGE_ALERT, START_TYPING, STOP_TYPING, ONLINE_USERS, CHAT_JOINED, CHAT_LEAVED } from "../constants/events";
import api from "../redux/api/api";
import toast from "react-hot-toast";

export const useSocketEvents = (socket, eventHandler) => {
  useEffect(() => {
    if (!socket) return;

    Object.entries(eventHandler).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    return () => {
      Object.entries(eventHandler).forEach(([event, handler]) => {
        socket.off(event, handler);
      });
    };
  }, [socket, eventHandler]);
};

export const useErrors = (errors) => {
  useEffect(() => {
    errors.forEach(({ isError, error }) => {
      if (isError) {
        toast.error(error?.data?.message || "Something went wrong!");
      }
    });
  }, [errors]);
};

export const useAsyncMutation = (mutationHook) => {
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState(null);

  const [mutate] = mutationHook();

  const executeMutation = async (toastMessage, ...args) => {
    setIsLoading(true);
    const toastId = toast.loading(toastMessage || "Updating data...");

    try {
      const res = await mutate(...args);

      if (res.data) {
        toast.success(res.data.message || "Updated data successfully", {
          id: toastId,
        });
        setData(res.data);
      } else {
        toast.error(res?.error?.data?.message || "Something went wrong", {
          id: toastId,
        });
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong", { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  return [executeMutation, isLoading, data];
};

// Hook for message read receipt real-time updates
export const useMessageReadReceipts = () => {
  const dispatch = useDispatch();
  const socket = getSocket();

  const handleMessageSeen = useCallback((data) => {
    console.log("📖 Message seen:", data);
    
    // Invalidate message queries to update read receipts
    dispatch(api.util.invalidateTags(["Message"]));
  }, [dispatch]);

  useEffect(() => {
    if (!socket) return;

    // Listen for message seen events
    socket.on("message:seen", handleMessageSeen);

    return () => {
      socket.off("message:seen", handleMessageSeen);
    };
  }, [socket, handleMessageSeen]);
};
