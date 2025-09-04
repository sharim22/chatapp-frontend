import React, {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import AppLayout from "../components/layout/AppLayout";
import {
  Layout,
  Input,
  Button,
  Avatar,
  Typography,
  Space,
  Divider,
  Spin,
  Empty,
  Tooltip,
  Badge,
  Card,
  List,
  message,
} from "antd";
import {
  SendOutlined,
  PaperClipOutlined,
  SmileOutlined,
  MoreOutlined,
  UserOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { grayColor, orange } from "../constants/color";
import FileMenu from "../components/dialogs/FileMenu";
import MessageComponent from "../components/shared/MessageComponent";
import { getSocket } from "../socket";
import {
  ALERT,
  CHAT_JOINED,
  CHAT_LEAVED,
  NEW_MESSAGE,
  START_TYPING,
  STOP_TYPING,
} from "../constants/events";
import { useChatDetailsQuery, useGetMessagesQuery } from "../redux/api/api";
import { useErrors, useSocketEvents } from "../hooks/hook";
import { useInfiniteScrollTop } from "6pp";
import { useDispatch } from "react-redux";
import { setIsFileMenu } from "../redux/reducers/misc";
import { removeNewMessagesAlert } from "../redux/reducers/chat";
import { TypingLoader } from "../components/layout/Loaders";
import { useNavigate } from "react-router-dom";
import { transformImage } from "../lib/features";

// Styles
import "./Chat.css";

const { Content } = Layout;
const { TextArea } = Input;
const { Title, Text } = Typography;

const Chat = ({ chatId, user }) => {
  const socket = getSocket();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const bottomRef = useRef(null);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [page, setPage] = useState(1);
  const [fileMenuAnchor, setFileMenuAnchor] = useState(null);

  const [IamTyping, setIamTyping] = useState(false);
  const [userTyping, setUserTyping] = useState(false);
  const typingTimeout = useRef(null);

  const chatDetails = useChatDetailsQuery({ chatId, skip: !chatId });

  const oldMessagesChunk = useGetMessagesQuery({ chatId, page });

  const { data: oldMessages, setData: setOldMessages } = useInfiniteScrollTop(
    containerRef,
    oldMessagesChunk.data?.totalPages,
    page,
    setPage,
    oldMessagesChunk.data?.messages
  );

  const errors = [
    { isError: chatDetails.isError, error: chatDetails.error },
    { isError: oldMessagesChunk.isError, error: oldMessagesChunk.error },
  ];

  const members = chatDetails?.data?.chat?.members;
  const chat = chatDetails?.data?.chat;

  const messageOnChange = (e) => {
    setMessage(e.target.value);

    if (!IamTyping) {
      socket.emit(START_TYPING, { members, chatId });
      setIamTyping(true);
    }

    if (typingTimeout.current) clearTimeout(typingTimeout.current);

    typingTimeout.current = setTimeout(() => {
      socket.emit(STOP_TYPING, { members, chatId });
      setIamTyping(false);
    }, [2000]);
  };

  const handleFileOpen = (e) => {
    dispatch(setIsFileMenu(true));
    setFileMenuAnchor(e.currentTarget);
  };

  const submitHandler = (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    // Emitting the message to the server
    socket.emit(NEW_MESSAGE, { chatId, members, message });
    setMessage("");
  };

  useEffect(() => {
    socket.emit(CHAT_JOINED, { userId: user._id, members });
    dispatch(removeNewMessagesAlert(chatId));

    return () => {
      setMessages([]);
      setMessage("");
      setOldMessages([]);
      setPage(1);
      socket.emit(CHAT_LEAVED, { userId: user._id, members });
    };
  }, [chatId]);

  useEffect(() => {
    if (bottomRef.current)
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (chatDetails.isError) return navigate("/");
  }, [chatDetails.isError]);

  const newMessagesListener = useCallback(
    (data) => {
      if (data.chatId !== chatId) return;

      setMessages((prev) => [...prev, data.message]);
    },
    [chatId]
  );

  const startTypingListener = useCallback(
    (data) => {
      if (data.chatId !== chatId) return;

      setUserTyping(true);
    },
    [chatId]
  );

  const stopTypingListener = useCallback(
    (data) => {
      if (data.chatId !== chatId) return;
      setUserTyping(false);
    },
    [chatId]
  );

  const alertListener = useCallback(
    (data) => {
      if (data.chatId !== chatId) return;
      const messageForAlert = {
        content: data.message,
        sender: {
          _id: "djasdhajksdhasdsadasdas",
          name: "Admin",
        },
        chat: chatId,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, messageForAlert]);
    },
    [chatId]
  );

  const eventHandler = {
    [ALERT]: alertListener,
    [NEW_MESSAGE]: newMessagesListener,
    [START_TYPING]: startTypingListener,
    [STOP_TYPING]: stopTypingListener,
  };

  useSocketEvents(socket, eventHandler);

  useErrors(errors);

  const allMessages = [...oldMessages, ...messages];

  return chatDetails.isLoading ? (
    <div style={{ 
      display: "flex", 
      justifyContent: "center", 
      alignItems: "center", 
      height: "100vh" 
    }}>
      <Spin size="large" />
    </div>
  ) : (
    <Layout style={{ height: "100vh", background: "#f5f5f5" }}>
      {/* Chat Header */}
      <div 
        className="chat-header"
        style={{
          background: "white",
          borderBottom: "1px solid #f0f0f0",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Badge
            dot={true}
            offset={[-2, 2]}
            color="#52c41a"
          >
            <Avatar
              size="large"
              src={chat?.avatar?.url ? transformImage(chat.avatar.url) : undefined}
              icon={chat?.groupChat ? <TeamOutlined /> : <UserOutlined />}
              style={{
                backgroundColor: chat?.groupChat ? "#722ed1" : "#1890ff",
                border: "2px solid #f0f0f0"
              }}
            />
          </Badge>
          <div>
            <Title level={4} style={{ margin: 0, color: "#262626" }}>
              {chat?.name || "Chat"}
            </Title>
            <Text type="secondary" style={{ fontSize: "12px" }}>
              {chat?.groupChat ? `${chat?.members?.length || 0} members` : "Online"}
            </Text>
          </div>
        </div>
        
        <Space>
          <Tooltip title="More options">
            <Button
              type="text"
              icon={<MoreOutlined />}
              style={{ color: "#8c8c8c" }}
            />
          </Tooltip>
        </Space>
      </div>

      {/* Messages Area */}
      <Content
        ref={containerRef}
        style={{
          flex: 1,
          padding: "20px",
          overflow: "auto",
          background: "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)",
          position: "relative"
        }}
        className="chat-messages-area"
      >
        {allMessages.length === 0 ? (
          <div style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
            textAlign: "center"
          }}>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No messages yet"
            >
              <Text type="secondary">
                Start the conversation by sending a message!
              </Text>
            </Empty>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {allMessages.map((msg) => (
              <MessageComponent 
                key={msg._id} 
                message={msg} 
                user={user} 
                isGroupChat={chat?.groupChat}
              />
            ))}
          </div>
        )}

        {userTyping && (
          <div style={{
            padding: "12px 16px",
            background: "white",
            borderRadius: "12px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            marginTop: "12px",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            <Avatar size="small" icon={<UserOutlined />} />
            <Text type="secondary" style={{ fontSize: "12px" }}>
              Someone is typing...
            </Text>
            <div className="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </Content>

      {/* Message Input Area - WhatsApp Style */}
      <div style={{
        background: "#f0f2f5",
        borderTop: "1px solid #e9edef",
        padding: "10px 16px",
        position: "relative"
      }}>
        <form onSubmit={submitHandler}>
          <div 
            className="message-input-container"
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "8px",
              background: "white",
              borderRadius: "24px",
              padding: "8px 12px",
              border: "1px solid #e9edef",
              boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              position: "relative"
            }}
          >
            {/* Emoji Button */}
            <Tooltip title="Emoji">
              <Button
                type="text"
                icon={<SmileOutlined />}
                style={{
                  color: "#54656f",
                  minWidth: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "none",
                  background: "transparent"
                }}
                className="emoji-button"
              />
            </Tooltip>

            {/* Attachment Button */}
            <Tooltip title="Attach">
              <Button
                type="text"
                icon={<PaperClipOutlined />}
                onClick={handleFileOpen}
                style={{
                  color: "#54656f",
                  minWidth: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "none",
                  background: "transparent"
                }}
                className="attach-button"
              />
            </Tooltip>

            {/* Message Input */}
            <div style={{
              flex: 1,
              position: "relative",
              minHeight: "20px"
            }}>
              <TextArea
                placeholder="Type a message"
                value={message}
                onChange={messageOnChange}
                autoSize={{ minRows: 1, maxRows: 6 }}
                style={{
                  border: "none",
                  background: "transparent",
                  resize: "none",
                  fontSize: "15px",
                  lineHeight: "20px",
                  padding: "8px 0",
                  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                  color: "#111b21",
                  outline: "none",
                  boxShadow: "none"
                }}
                onPressEnter={(e) => {
                  if (!e.shiftKey) {
                    e.preventDefault();
                    submitHandler(e);
                  }
                }}
              />
            </div>

            {/* Send Button */}
            {message.trim() ? (
              <Tooltip title="Send">
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  htmlType="submit"
                  style={{
                    background: "#008069",
                    border: "none",
                    borderRadius: "50%",
                    minWidth: "32px",
                    height: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "none"
                  }}
                  className="send-button"
                />
              </Tooltip>
            ) : (
              <Tooltip title="Voice message">
                <Button
                  type="text"
                  icon={<div style={{
                    width: "16px",
                    height: "16px",
                    borderRadius: "50%",
                    background: "#54656f",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}>
                    <div style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: "white"
                    }} />
                  </div>}
                  style={{
                    minWidth: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "none",
                    background: "transparent"
                  }}
                  className="voice-button"
                />
              </Tooltip>
            )}
          </div>
        </form>

        {/* Typing Indicator */}
        {IamTyping && (
          <div style={{
            position: "absolute",
            bottom: "100%",
            left: "20px",
            background: "#667781",
            color: "white",
            padding: "4px 12px",
            borderRadius: "12px",
            fontSize: "12px",
            marginBottom: "8px",
            animation: "slideUp 0.3s ease-out"
          }}>
            typing...
          </div>
        )}
      </div>

      <FileMenu anchorE1={fileMenuAnchor} chatId={chatId} />
    </Layout>
  );
};

export default AppLayout()(Chat);
