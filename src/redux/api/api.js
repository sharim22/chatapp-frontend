import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { server } from "../../constants/config";

const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: `${server}/api/v1/` }),
  tagTypes: ["Chat", "User", "Message", "Story"],

  endpoints: (builder) => ({
    myChats: builder.query({
      query: () => ({
        url: "chat/my",
        credentials: "include",
      }),
      providesTags: ["Chat"],
    }),

    searchUser: builder.query({
      query: (name) => ({
        url: `user/search?name=${name}`,
        credentials: "include",
      }),
      providesTags: ["User"],
    }),

    sendFriendRequest: builder.mutation({
      query: (data) => ({
        url: "user/sendrequest",
        method: "PUT",
        credentials: "include",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),

    getNotifications: builder.query({
      query: () => ({
        url: `user/notifications`,
        credentials: "include",
      }),
      keepUnusedDataFor: 0,
    }),

    acceptFriendRequest: builder.mutation({
      query: (data) => ({
        url: "user/acceptrequest",
        method: "PUT",
        credentials: "include",
        body: data,
      }),
      invalidatesTags: ["Chat"],
    }),

    chatDetails: builder.query({
      query: ({ chatId, populate = false }) => {
        let url = `chat/${chatId}`;
        if (populate) url += "?populate=true";

        return {
          url,
          credentials: "include",
        };
      },
      providesTags: ["Chat"],
    }),

    getMessages: builder.query({
      query: ({ chatId, page }) => ({
        url: `chat/message/${chatId}?page=${page}`,
        credentials: "include",
      }),
      keepUnusedDataFor: 0,
    }),
    markMessageAsSeen: builder.mutation({
      query: (messageId) => ({
        url: `chat/message/${messageId}/seen`,
        method: "POST",
        credentials: "include",
      }),
      invalidatesTags: ["Message"],
    }),
    getMessageSeenInfo: builder.query({
      query: (messageId) => ({
        url: `chat/message/${messageId}/seen`,
        credentials: "include",
      }),
      providesTags: ["Message"],
    }),

    sendAttachments: builder.mutation({
      query: (data) => ({
        url: "chat/message",
        method: "POST",
        credentials: "include",
        body: data,
      }),
    }),

    myGroups: builder.query({
      query: () => ({
        url: "chat/my/groups",
        credentials: "include",
      }),
      providesTags: ["Chat"],
    }),

    availableFriends: builder.query({
      query: (chatId) => {
        let url = `user/friends`;
        if (chatId) url += `?chatId=${chatId}`;

        return {
          url,
          credentials: "include",
        };
      },
      providesTags: ["Chat"],
    }),

    newGroup: builder.mutation({
      query: ({ name, members }) => ({
        url: "chat/new",
        method: "POST",
        credentials: "include",
        body: { name, members },
      }),
      invalidatesTags: ["Chat"],
    }),

    renameGroup: builder.mutation({
      query: ({ chatId, name }) => ({
        url: `chat/${chatId}`,
        method: "PUT",
        credentials: "include",
        body: { name },
      }),
      invalidatesTags: ["Chat"],
    }),

    removeGroupMember: builder.mutation({
      query: ({ chatId, userId }) => ({
        url: `chat/removemember`,
        method: "PUT",
        credentials: "include",
        body: { chatId, userId },
      }),
      invalidatesTags: ["Chat"],
    }),

    addGroupMembers: builder.mutation({
      query: ({ members, chatId }) => ({
        url: `chat/addmembers`,
        method: "PUT",
        credentials: "include",
        body: { members, chatId },
      }),
      invalidatesTags: ["Chat"],
    }),

    deleteChat: builder.mutation({
      query: (chatId) => ({
        url: `chat/${chatId}`,
        method: "DELETE",
        credentials: "include",
      }),
      invalidatesTags: ["Chat"],
    }),

    leaveGroup: builder.mutation({
      query: (chatId) => ({
        url: `chat/leave/${chatId}`,
        method: "DELETE",
        credentials: "include",
      }),
      invalidatesTags: ["Chat"],
    }),

    // Profile
    updateMyProfile: builder.mutation({
      query: ({ name, username, bio }) => ({
        url: "user/update",
        method: "PUT",
        credentials: "include",
        body: { name, username, bio },
      }),
      invalidatesTags: ["User"],
    }),

    updateMyAvatar: builder.mutation({
      query: (formData) => ({
        url: "user/avatar",
        method: "PUT",
        credentials: "include",
        body: formData,
      }),
      invalidatesTags: ["User"],
    }),

    deleteMyAccount: builder.mutation({
      query: () => ({
        url: "user/me",
        method: "DELETE",
        credentials: "include",
      }),
    }),

    // Stories
    createStory: builder.mutation({
      query: (formData) => ({
        url: "story",
        method: "POST",
        credentials: "include",
        body: formData,
      }),
      invalidatesTags: ["Story"],
    }),
    getStoryFeed: builder.query({
      query: () => ({ url: "story/feed", credentials: "include" }),
      keepUnusedDataFor: 0,
      providesTags: ["Story"],
    }),
    getMyStories: builder.query({
      query: () => ({ url: "story/me", credentials: "include" }),
      keepUnusedDataFor: 0,
      providesTags: ["Story"],
    }),
    markStoryAsSeen: builder.mutation({
      query: (storyId) => ({
        url: `story/${storyId}/seen`,
        method: "POST",
        credentials: "include",
      }),
      invalidatesTags: ["Story"],
    }),
    getStorySeenInfo: builder.query({
      query: (storyId) => ({ 
        url: `story/${storyId}/seen`, 
        credentials: "include" 
      }),
      keepUnusedDataFor: 0,
      providesTags: ["Story"],
    }),
    deleteStory: builder.mutation({
      query: (storyId) => ({
        url: `story/${storyId}`,
        method: "DELETE",
        credentials: "include",
      }),
      invalidatesTags: ["Story"],
    }),
    addStoryReaction: builder.mutation({
      query: ({ storyId, emoji }) => ({
        url: `story/${storyId}/reaction`,
        method: "POST",
        credentials: "include",
        body: { emoji },
      }),
      invalidatesTags: ["Story"],
    }),
    addStoryComment: builder.mutation({
      query: ({ storyId, text }) => ({
        url: `story/${storyId}/comment`,
        method: "POST",
        credentials: "include",
        body: { text },
      }),
      invalidatesTags: ["Story"],
    }),
    getStoryReactions: builder.query({
      query: (storyId) => ({
        url: `story/${storyId}/reactions`,
        credentials: "include",
      }),
      providesTags: ["Story"],
    }),
  }),
});

export default api;
export const {
  useMyChatsQuery,
  useLazySearchUserQuery,
  useSendFriendRequestMutation,
  useGetNotificationsQuery,
  useAcceptFriendRequestMutation,
  useChatDetailsQuery,
  useGetMessagesQuery,
  useMarkMessageAsSeenMutation,
  useGetMessageSeenInfoQuery,
  useSendAttachmentsMutation,
  useMyGroupsQuery,
  useAvailableFriendsQuery,
  useNewGroupMutation,
  useRenameGroupMutation,
  useRemoveGroupMemberMutation,
  useAddGroupMembersMutation,
  useDeleteChatMutation,
  useLeaveGroupMutation,
  useUpdateMyProfileMutation,
  useUpdateMyAvatarMutation,
  useDeleteMyAccountMutation,
  useCreateStoryMutation,
  useGetStoryFeedQuery,
  useGetMyStoriesQuery,
  useMarkStoryAsSeenMutation,
  useGetStorySeenInfoQuery,
  useDeleteStoryMutation,
  useAddStoryReactionMutation,
  useAddStoryCommentMutation,
  useGetStoryReactionsQuery,
} = api;
