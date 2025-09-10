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
import { EyeOutlined, UserOutlined, CheckOutlined, CheckCircleOutlined } from "@ant-design/icons";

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

  // Get seen information for all messages
  const { data: seenInfo } = useGetMessageSeenInfoQuery(_id, {
    skip: !_id,
  });

  const seenBy = seenInfo?.message?.seenBy || [];
  const seenCount = seenInfo?.seenCount || 0;

  // Check if message has been seen by at least one person
  const hasBeenSeen = seenCount > 0;

  const handleMessageClick = () => {
    if (hasBeenSeen) {
      setShowSeenInfo(!showSeenInfo);
    }
  };

  // Get read receipt icon based on seen status
  const getReadReceiptIcon = () => {
    if (!sameSender) return null; // Only show for sent messages
    
    if (hasBeenSeen) {
      return <CheckCircleOutlined style={{ fontSize: "14px", color: "#52c41a" }} />;
    } else {
      return <CheckOutlined style={{ fontSize: "12px", color: "#8c8c8c" }} />;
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
        cursor: hasBeenSeen ? "pointer" : "default",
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

          // Check if this is a story attachment
          if (attachment.fromStory) {
            return (
              <Box key={index} style={{ marginTop: "8px" }}>
                <div style={{
                  border: "2px solid #dcf8c6",
                  borderRadius: "12px",
                  padding: "8px",
                  background: "rgba(220, 248, 198, 0.1)",
                  position: "relative"
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "8px"
                  }}>
                    <span style={{ fontSize: "16px" }}>📸</span>
                    <Text style={{ 
                      fontSize: "12px", 
                      color: "#075e54",
                      fontWeight: "500"
                    }}>
                      Story from {attachment.storyOwner}
                    </Text>
                  </div>
                  
                  {attachment.type === "video" ? (
                    <video
                      src={url}
                      controls
                      style={{
                        width: "100%",
                        maxWidth: "200px",
                        borderRadius: "8px",
                        objectFit: "cover"
                      }}
                    />
                  ) : (
                    <img
                      src={url}
                      alt="Story"
                      style={{
                        width: "100%",
                        maxWidth: "200px",
                        borderRadius: "8px",
                        objectFit: "cover"
                      }}
                    />
                  )}
                  
                  {attachment.caption && (
                    <Text style={{ 
                      fontSize: "12px", 
                      color: "#666",
                      marginTop: "4px",
                      fontStyle: "italic"
                    }}>
                      "{attachment.caption}"
                    </Text>
                  )}
                </div>
              </Box>
            );
          }

          // Regular attachment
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

        {/* Read receipt indicators */}
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          {/* Single check for sent, double check for delivered, blue check for read */}
          {getReadReceiptIcon()}
          
          {/* Seen count for group chats */}
          {isGroupChat && seenCount > 0 && (
            <Tooltip title={`Seen by ${seenCount} people`}>
              <div style={{ display: "flex", alignItems: "center", gap: "2px" }}>
                <EyeOutlined style={{ fontSize: "10px", color: "#52c41a" }} />
                <Text style={{ fontSize: "10px", color: "#52c41a" }}>
                  {seenCount}
                </Text>
              </div>
            </Tooltip>
          )}
        </div>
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
            {isGroupChat ? "Seen by:" : "Read by:"}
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
