import { Typography, Tooltip, Avatar, Space } from "antd";
import { Box } from "@mui/material";
import React, { memo, useState, useEffect } from "react";
import { lightBlue } from "../../constants/color";
import moment from "moment";
import { fileFormat } from "../../lib/features";
import RenderAttachment from "./RenderAttachment";
import { motion } from "framer-motion";
import { useMarkMessageAsSeenMutation, useGetMessageSeenInfoQuery } from "../../redux/api/api";
import { useSelector } from "react-redux";
import { transformImage } from "../../lib/features";
import { EyeOutlined, UserOutlined } from "@ant-design/icons";

const { Text } = Typography;

const MessageComponent = ({ message, user, isGroupChat = false }) => {
  const { sender, content, attachments = [], createdAt, _id } = message;
  const [showSeenInfo, setShowSeenInfo] = useState(false);

  const sameSender = sender?._id === user?._id;

  const timeAgo = moment(createdAt).fromNow();

  // Mark message as seen when component mounts (if not sent by current user)
  const [markMessageAsSeen] = useMarkMessageAsSeenMutation();
  
  useEffect(() => {
    if (!sameSender && _id) {
      markMessageAsSeen(_id);
    }
  }, [_id, sameSender, markMessageAsSeen]);

  // Get seen information for group chats
  const { data: seenInfo } = useGetMessageSeenInfoQuery(_id, {
    skip: !isGroupChat || !_id,
  });

  const seenBy = seenInfo?.message?.seenBy || [];
  const seenCount = seenInfo?.seenCount || 0;

  const handleMessageClick = () => {
    if (isGroupChat && seenCount > 0) {
      setShowSeenInfo(!showSeenInfo);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: sameSender ? "100%" : "-100%" }}
      whileInView={{ opacity: 1, x: 0 }}
      style={{
        alignSelf: sameSender ? "flex-end" : "flex-start",
        backgroundColor: "white",
        color: "black",
        borderRadius: "12px",
        padding: "12px",
        width: "fit-content",
        maxWidth: "70%",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        cursor: isGroupChat && seenCount > 0 ? "pointer" : "default",
        position: "relative",
      }}
      onClick={handleMessageClick}
      className="message-component"
    >
      {!sameSender && (
        <Text 
          strong 
          style={{ 
            color: lightBlue, 
            fontSize: "12px",
            display: "block",
            marginBottom: "4px"
          }}
        >
          {sender?.name}
        </Text>
      )}

      {content && (
        <Text style={{ 
          fontSize: "14px", 
          lineHeight: "1.4",
          wordBreak: "break-word"
        }}>
          {content}
        </Text>
      )}

      {attachments.length > 0 &&
        attachments.map((attachment, index) => {
          const url = attachment.url;
          const file = fileFormat(url);

          return (
            <Box key={index} style={{ marginTop: "8px" }}>
              <a
                href={url}
                target="_blank"
                download
                style={{
                  color: "black",
                  textDecoration: "none",
                }}
              >
                {RenderAttachment(file, url)}
              </a>
            </Box>
          );
        })}

      <div style={{ 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "space-between",
        marginTop: "8px",
        gap: "8px"
      }}>
        <Text 
          type="secondary" 
          style={{ 
            fontSize: "11px",
            color: "#8c8c8c"
          }}
        >
          {timeAgo}
        </Text>

        {/* Seen indicator for group chats */}
        {isGroupChat && seenCount > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <EyeOutlined style={{ fontSize: "12px", color: "#52c41a" }} />
            <Text style={{ fontSize: "11px", color: "#52c41a" }}>
              {seenCount} seen
            </Text>
          </div>
        )}
      </div>

      {/* Seen information popup */}
      {showSeenInfo && seenBy.length > 0 && (
        <div style={{
          position: "absolute",
          bottom: "100%",
          left: sameSender ? "auto" : "0",
          right: sameSender ? "0" : "auto",
          background: "white",
          borderRadius: "8px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          padding: "12px",
          marginBottom: "8px",
          minWidth: "200px",
          zIndex: 1000,
          border: "1px solid #f0f0f0"
        }}>
          <Text strong style={{ fontSize: "12px", marginBottom: "8px", display: "block" }}>
            Seen by:
          </Text>
          <Space direction="vertical" size="small" style={{ width: "100%" }}>
            {seenBy.map((seen, index) => (
              <div key={index} style={{
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}>
                <Avatar
                  size="small"
                  src={transformImage(seen.user?.avatar?.url)}
                  icon={<UserOutlined />}
                  style={{ width: "20px", height: "20px" }}
                />
                <Text style={{ fontSize: "12px" }}>
                  {seen.user?.name}
                </Text>
                <Text type="secondary" style={{ fontSize: "10px" }}>
                  {moment(seen.seenAt).fromNow()}
                </Text>
              </div>
            ))}
          </Space>
        </div>
      )}
    </motion.div>
  );
};

export default memo(MessageComponent);
