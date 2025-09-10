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
import { useErrors, useSocketEvents, useMessageReadReceipts } from "../hooks/hook";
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
  const [lastMessageSeen, setLastMessageSeen] = useState(false);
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

  // Initialize message read receipt real-time updates
  useMessageReadReceipts();

  useErrors(errors);

  const allMessages = [...oldMessages, ...messages];

  // Check if last message is seen (for direct messages)
  useEffect(() => {
    if (!chat?.groupChat && allMessages.length > 0) {
      const lastMessage = allMessages[allMessages.length - 1];
      if (lastMessage && lastMessage.sender?._id === user?._id) {
        // Check if the last message has been seen
        const hasBeenSeen = lastMessage.seenBy && lastMessage.seenBy.length > 0;
        setLastMessageSeen(hasBeenSeen);
      }
    }
  }, [allMessages, chat?.groupChat, user?._id]);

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
              {chat?.groupChat ? `${chat?.members?.length || 0} members` : (
                userTyping ? "typing..." : (
                  lastMessageSeen ? "Seen" : "Online"
                )
              )}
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
          background: "#efeae2",
          backgroundImage: "url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxwYXR0ZXJuIGlkPSJ3aGF0c2FwcFBhdHRlcm4iIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIj4KICAgICAgPHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIyMDAiIGZpbGw9IiNlZmVhZTIiLz4KICAgICAgPGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iMiIgZmlsbD0icmdiYSgxODAsMTgwLDE4MCwwLjEpIi8+CiAgICAgIDxjaXJjbGUgY3g9IjE1MCIgY3k9IjMwIiByPSIxLjUiIGZpbGw9InJnYmEoMTgwLDE4MCwxODAsMC4xKSIvPgogICAgICA8Y2lyY2xlIGN4PSIyMCIgY3k9IjEwMCIgcj0iMSIgZmlsbD0icmdiYSgxODAsMTgwLDE4MCwwLjA4KSIvPgogICAgICA8Y2lyY2xlIGN4PSIxODAiIGN5PSI4MCIgcj0iMi41IiBmaWxsPSJyZ2JhKDE4MCwxODAsMTgwLDAuMDYpIi8+CiAgICAgIDxjaXJjbGUgY3g9IjEwMCIgY3k9IjE1MCIgcj0iMS44IiBmaWxsPSJyZ2JhKDE4MCwxODAsMTgwLDAuMDkpIi8+CiAgICAgIDxjaXJjbGUgY3g9IjE3MCIgY3k9IjE3MCIgcj0iMSIgZmlsbD0icmdiYSgxODAsMTgwLDE4MCwwLjA3KSIvPgogICAgICA8Y2lyY2xlIGN4PSI0MCIgY3k9IjE4MCIgcj0iMS41IiBmaWxsPSJyZ2JhKDE4MCwxODAsMTgwLDAuMDUpIi8+CiAgICAgIDxjaXJjbGUgY3g9IjEzMCIgY3k9IjIwIiByPSIwLjgiIGZpbGw9InJnYmEoMTgwLDE4MCwxODAsMC4xKSIvPgogICAgICA8Y2lyY2xlIGN4PSIxOTAiIGN5PSIxMjAiIHI9IjEuMiIgZmlsbD0icmdiYSgxODAsMTgwLDE4MCwwLjA4KSIvPgogICAgICA8Y2lyY2xlIGN4PSI2MCIgY3k9IjE0MCIgcj0iMC42IiBmaWxsPSJyZ2JhKDE4MCwxODAsMTgwLDAuMDcpIi8+CiAgICAgIDxjaXJjbGUgY3g9IjE2MCIgY3k9IjEwMCIgcj0iMS40IiBmaWxsPSJyZ2JhKDE4MCwxODAsMTgwLDAuMDYpIi8+CiAgICAgIDxjaXJjbGUgY3g9IjgwIiBjeT0iNjAiIHI9IjEiIGZpbGw9InJnYmEoMTgwLDE4MCwxODAsMC4wOCkiLz4KICAgICAgPGNpcmNsZSBjeD0iMTQwIiBjeT0iMTgwIiByPSIwLjkiIGZpbGw9InJnYmEoMTgwLDE4MCwxODAsMC4wNSkiLz4KICAgICAgPGNpcmNsZSBjeD0iMTIwIiBjeT0iNDAiIHI9IjEuNiIgZmlsbD0icmdiYSgxODAsMTgwLDE4MCwwLjA5KSIvPgogICAgICA8Y2lyY2xlIGN4PSIyMCIgY3k9IjE2MCIgcj0iMS4zIiBmaWxsPSJyZ2JhKDE4MCwxODAsMTgwLDAuMDcpIi8+CiAgICAgIDxjaXJjbGUgY3g9IjE4MCIgY3k9IjE0MCIgcj0iMC43IiBmaWxsPSJyZ2JhKDE4MCwxODAsMTgwLDAuMDYpIi8+CiAgICAgIDxjaXJjbGUgY3g9IjEwMCIgY3k9IjE4MCIgcj0iMS4xIiBmaWxsPSJyZ2JhKDE4MCwxODAsMTgwLDAuMDgpIi8+CiAgICA8L3BhdHRlcm4+CiAgPC9kZWZzPgogIDxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjd2hhdHNhcHBQYXR0ZXJuKSIvPgo8L3N2Zz4=')",
          backgroundRepeat: "repeat",
          backgroundSize: "200px 200px",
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
