import React, { useMemo, useState, Suspense, lazy } from "react";
import {
  Layout,
  Input,
  Typography,
  Divider,
  Space,
  Avatar,
  Badge,
  List,
  Card,
  Tag,
  Empty,
  Spin,
  Tooltip,
} from "antd";
import {
  SearchOutlined,
  UserOutlined,
  TeamOutlined,
  MessageOutlined,
  DeleteOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import ChatItem from "../shared/ChatItem";
import { transformImage } from "../../lib/features";

// Styles
import "./ChatList.css";

const Stories = lazy(() => import("./Stories"));

const { Sider } = Layout;
const { Search } = Input;
const { Title, Text } = Typography;

const ChatList = ({
  w = "100%",
  chats = [],
  chatId,
  onlineUsers = [],
  newMessagesAlert = [
    {
      chatId: "",
      count: 0,
    },
  ],
  handleDeleteChat,
}) => {
  const [query, setQuery] = useState("");

  const { directChats, groupChats } = useMemo(() => {
    const filtered = chats.filter((c) =>
      c?.name?.toLowerCase?.().includes(query.toLowerCase())
    );
    return {
      directChats: filtered.filter((c) => !c.groupChat),
      groupChats: filtered.filter((c) => c.groupChat),
    };
  }, [chats, query]);

  const renderChatItem = (data, index) => {
        const { avatar, _id, name, groupChat, members } = data;
        const newMessageAlert = newMessagesAlert.find(
          ({ chatId }) => chatId === _id
        );
        const isOnline = members?.some((member) =>
          onlineUsers.includes(member)
        );
    const isSelected = chatId === _id;

    // Handle avatar data - avatar can be an array or single object
    const getAvatarUrl = () => {
      if (Array.isArray(avatar) && avatar.length > 0) {
        return transformImage(avatar[0]); // Take first avatar from array and transform
      } else if (avatar && typeof avatar === 'object' && avatar.url) {
        return transformImage(avatar.url);
      } else if (typeof avatar === 'string') {
        return transformImage(avatar);
      }
      return null;
    };

    const avatarUrl = getAvatarUrl();

        return (
      <List.Item
              key={_id}
        style={{
          padding: "12px 16px",
          cursor: "pointer",
          backgroundColor: isSelected ? "#e6f7ff" : "transparent",
          borderLeft: isSelected ? "3px solid #1890ff" : "3px solid transparent",
          transition: "all 0.3s ease",
          margin: "4px 8px",
          borderRadius: "8px",
        }}
        className="chat-list-item"
        onClick={() => {
          // Handle chat selection
          window.location.href = `/chat/${_id}`;
        }}
      >
        <List.Item.Meta
          avatar={
            <Badge
              dot={isOnline}
              offset={[-2, 2]}
              color="#52c41a"
            >
              <Avatar
                size="large"
                src={avatarUrl}
                icon={groupChat ? <TeamOutlined /> : <UserOutlined />}
                style={{
                  backgroundColor: groupChat ? "#722ed1" : "#1890ff",
                  border: isSelected ? "2px solid #1890ff" : "2px solid #f0f0f0",
                }}
                onError={() => {
                  // Fallback to icon if image fails to load
                  return true;
                }}
              />
            </Badge>
          }
          title={
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Text
                strong
                style={{
                  color: isSelected ? "#1890ff" : "#262626",
                  fontSize: "14px",
                }}
                ellipsis={{ tooltip: name }}
              >
                {name}
              </Text>
              {newMessageAlert && (
                <Badge
                  count={newMessageAlert.count}
                  size="small"
                  style={{ backgroundColor: "#ff4d4f" }}
                />
              )}
            </div>
          }
          description={
            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              {groupChat && (
                <Tag size="small" color="purple" icon={<TeamOutlined />}>
                  Group
                </Tag>
              )}
              <Text type="secondary" style={{ fontSize: "12px" }}>
                {members?.length || 0} {groupChat ? "members" : "online"}
              </Text>
            </div>
          }
        />
      </List.Item>
    );
  };

  const renderSection = (title, items, icon, color) => (
    <div style={{ marginBottom: "16px" }}>
      <div
        style={{
          padding: "12px 16px",
          backgroundColor: "#fafafa",
          borderBottom: "1px solid #f0f0f0",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        {icon}
        <Text strong style={{ color: color }}>
          {title} ({items.length})
        </Text>
      </div>
      {items.length > 0 ? (
        <List
          dataSource={items}
          renderItem={renderChatItem}
          style={{ padding: "8px 0" }}
        />
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={`No ${title.toLowerCase()} found`}
          style={{ padding: "24px" }}
        />
      )}
    </div>
  );

  return (
    <Sider
      width={w}
      style={{
        background: "#ffffff",
        borderRight: "1px solid #f0f0f0",
        overflow: "auto",
        height: "100vh",
      }}
      className="chat-list-sider"
    >
      {/* Stories Section */}
      <div style={{ padding: "16px", borderBottom: "1px solid #f0f0f0" }}>
        <Suspense fallback={<Spin size="small" />}>
          <Stories />
        </Suspense>
      </div>

      {/* Header */}
      <div style={{ padding: "20px", borderBottom: "1px solid #f0f0f0", background: "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)" }}>
        <div style={{ display: "flex", alignItems: "center", marginBottom: "16px" }}>
          <div 
            className="icon-container"
            style={{ 
              width: "40px", 
              height: "40px", 
              borderRadius: "50%", 
              background: "linear-gradient(135deg, #1890ff 0%, #722ed1 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginRight: "12px",
              boxShadow: "0 2px 8px rgba(24, 144, 255, 0.3)"
            }}
          >
            <MessageOutlined style={{ color: "white", fontSize: "18px" }} />
          </div>
          <div>
            <Title level={4} style={{ margin: 0, color: "#262626", fontWeight: "600" }}>
          Chats & Groups
            </Title>
            <Text type="secondary" style={{ fontSize: "12px" }}>
              {chats.length} total conversations
            </Text>
          </div>
        </div>
        
        <div style={{ position: "relative" }}>
          <Search
            placeholder="Search chats, groups, or people..."
            allowClear
          value={query}
          onChange={(e) => setQuery(e.target.value)}
            size="large"
            style={{ 
              width: "100%",
              borderRadius: "12px",
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)"
            }}
            onSearch={(value) => setQuery(value)}
            enterButton={
              <div style={{ 
                background: "linear-gradient(135deg, #1890ff 0%, #722ed1 100%)",
                border: "none",
                borderRadius: "0 12px 12px 0",
                color: "white",
                padding: "8px 16px",
                display: "flex",
                alignItems: "center",
                gap: "4px"
              }}>
                <SearchOutlined />
                <span>Search</span>
              </div>
            }
          />
          
          {/* Search suggestions */}
          {query && (
            <div 
              className="search-suggestions"
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                background: "white",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                zIndex: 1000,
                marginTop: "4px",
                border: "1px solid #f0f0f0"
              }}
            >
              <div style={{ padding: "8px 12px", borderBottom: "1px solid #f0f0f0" }}>
                <Text type="secondary" style={{ fontSize: "12px" }}>
                  Quick filters:
                </Text>
              </div>
              <div style={{ padding: "4px" }}>
                <div 
                  style={{
                    padding: "8px 12px",
                    cursor: "pointer",
                    borderRadius: "6px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    transition: "background 0.2s ease"
                  }}
                  className="search-suggestion-item"
                  onClick={() => setQuery("")}
                >
                  <UserOutlined style={{ color: "#1890ff" }} />
                  <Text>Show all chats</Text>
                </div>
                <div 
                  style={{
                    padding: "8px 12px",
                    cursor: "pointer",
                    borderRadius: "6px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    transition: "background 0.2s ease"
                  }}
                  className="search-suggestion-item"
                  onClick={() => setQuery("group")}
                >
                  <TeamOutlined style={{ color: "#722ed1" }} />
                  <Text>Show only groups</Text>
                </div>
                <div 
                  style={{
                    padding: "8px 12px",
                    cursor: "pointer",
                    borderRadius: "6px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    transition: "background 0.2s ease"
                  }}
                  className="search-suggestion-item"
                  onClick={() => setQuery("online")}
                >
                  <div style={{ 
                    width: "8px", 
                    height: "8px", 
                    borderRadius: "50%", 
                    backgroundColor: "#52c41a" 
                  }} />
                  <Text>Show online users</Text>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Chat Sections */}
      <div style={{ flex: 1, overflow: "auto" }}>
        {renderSection(
          "Direct Chats",
          directChats,
          <UserOutlined style={{ color: "#1890ff" }} />,
          "#1890ff"
        )}
        
        <Divider style={{ margin: "8px 16px" }} />
        
        {renderSection(
          "Groups",
          groupChats,
          <TeamOutlined style={{ color: "#722ed1" }} />,
          "#722ed1"
        )}
      </div>

      {/* Empty State */}
      {chats.length === 0 && (
        <div style={{ padding: "24px", textAlign: "center" }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No chats available"
          >
            <Text type="secondary">
              Start a conversation or join a group to begin chatting!
            </Text>
          </Empty>
        </div>
      )}
    </Sider>
  );
};

export default ChatList;
