import React, { memo } from "react";
import { Link } from "../styles/StyledComponents";
import { Box, Chip, Stack, Typography } from "@mui/material";
import AvatarCard from "./AvatarCard";
import { motion } from "framer-motion";

const ChatItem = ({
  avatar = [],
  name,
  _id,
  groupChat = false,
  sameSender,
  isOnline,
  newMessageAlert,
  index = 0,
  handleDeleteChat,
}) => {
  const unreadCount = newMessageAlert?.count || 0;

  return (
    <Link
      sx={{
        padding: "0",
        textDecoration: "none",
      }}
      to={`/chat/${_id}`}
      onContextMenu={(e) => handleDeleteChat(e, _id, groupChat)}
    >
      <motion.div
        initial={{ opacity: 0, y: "-100%" }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 * index }}
        style={{
          display: "flex",
          gap: "1rem",
          alignItems: "center",
          backgroundColor: sameSender ? "#1f1f1f" : "transparent",
          color: sameSender ? "white" : "inherit",
          position: "relative",
          padding: "0.75rem 1rem",
          borderRadius: "0.5rem",
          margin: "0.25rem 0.5rem",
          cursor: "pointer",
          transition: "background 0.2s ease",
        }}
        className="chat-item"
      >
        <AvatarCard avatar={avatar} />

        <Stack sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap title={name}>
            {name}
          </Typography>
          {unreadCount > 0 && (
            <Chip
              label={`${unreadCount} new`}
              color="error"
              size="small"
              sx={{ width: "fit-content", mt: 0.25 }}
            />
          )}
        </Stack>

        {isOnline && (
          <Box
            sx={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              backgroundColor: "#1aaa55",
              position: "absolute",
              top: "50%",
              right: "0.75rem",
              transform: "translateY(-50%)",
              boxShadow: "0 0 0 2px #fff",
            }}
          />
        )}
      </motion.div>
    </Link>
  );
};

export default memo(ChatItem);
